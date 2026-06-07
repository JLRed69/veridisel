/**
 * VeriDisel — Firmware para TTGO T-A7670G
 *
 * Hardware:
 *   - ESP32 TTGO T-A7670G (A7670G LTE Cat-1 + GPS integrado)
 *   - Sensor de flujo OF05ZAT (engranajes, ~450 pulsos/L)
 *
 * Funciones:
 *   - Conteo de pulsos del sensor de flujo (ISR)
 *   - Lectura de posición GPS (UART2)
 *   - Envío de datos por LTE (HTTP POST a API REST)
 *   - Almacenamiento offline en SPIFFS si no hay red
 *   - Sincronización automática al recuperar señal
 */

#include <Arduino.h>
#include <SPIFFS.h>
#include <ArduinoJson.h>
#include "TinyGsmClient.h"   // TinyGSM: https://github.com/vshymanskyy/TinyGSM
#include "HardwareSerial.h"

// ─── Pines TTGO T-A7670G ───────────────────────────────────────────────────

// Modem A7670G (LTE + GPS integrado en el mismo chip)
#define MODEM_TX_PIN     27
#define MODEM_RX_PIN     26
#define MODEM_PWRKEY     4
#define MODEM_POWER_ON   25
#define MODEM_DTR        32
#define MODEM_RI         33

// GPS (compartido con el modem A7670G vía comandos AT)
// El A7670G tiene GPS integrado, se controla por AT+CGPS

// Sensor de flujo OF05ZAT
#define FLOW_SENSOR_PIN  34   // GPIO34 — entrada digital (pull-up interno no disponible en 34, usar externo)
#define FLOW_K_FACTOR    450  // pulsos por litro (calibrar físicamente)

// LED de estado (builtin TTGO)
#define LED_PIN          12

// ─── Configuración de red ──────────────────────────────────────────────────

// APN según operador en México
// Telcel: "internet.itelcel.com" | AT&T: "internet" | Movistar: "internet.movistar.mx"
#define APN              "internet.itelcel.com"
#define APN_USER         ""
#define APN_PASS         ""

// API VeriDisel
#define API_HOST         "api.veridisel.io"
#define API_PORT         443
#define API_PATH         "/v1/ingest"
#define API_KEY          "vd_sk_REEMPLAZAR_CON_TU_CLAVE"
#define DEVICE_ID        "VD-001"   // ID único del dispositivo

// Intervalo de envío en ms
#define SEND_INTERVAL_MS (30 * 1000UL)

// ─── Variables de flujo ────────────────────────────────────────────────────

volatile uint32_t pulseCount = 0;
portMUX_TYPE mux = portMUX_INITIALIZER_UNLOCKED;

// Acumuladores de sesión
float totalLitersSession = 0.0f;  // litros desde que arrancó
float lastSentLiters     = 0.0f;
bool  flowEventActive    = false;
unsigned long flowEventStart = 0;
float flowEventLiters    = 0.0f;

// Umbral mínimo para considerar evento de flujo (litros)
#define FLOW_MIN_LITERS  1.0f
// Tiempo de inactividad para cerrar un evento de flujo (ms)
#define FLOW_IDLE_MS     (10 * 1000UL)

// ─── Variables GPS ─────────────────────────────────────────────────────────

float gpsLat = 0.0f, gpsLng = 0.0f;
float gpsSpeed = 0.0f;
float gpsAlt   = 0.0f;
uint8_t gpsSats = 0;
bool  gpsValid  = false;

// ─── Variables de estado ───────────────────────────────────────────────────

unsigned long lastSendTime    = 0;
unsigned long lastFlowPulse   = 0;
bool modemReady   = false;
bool networkReady = false;
uint32_t pendingRecords = 0;

// ─── TinyGSM ──────────────────────────────────────────────────────────────

HardwareSerial modemSerial(1);
#define TINY_GSM_MODEM_A7670
TinyGsm modem(modemSerial);
TinyGsmClientSecure gsmClient(modem);

// ─── ISR — Contador de pulsos ──────────────────────────────────────────────

void IRAM_ATTR onFlowPulse() {
  portENTER_CRITICAL_ISR(&mux);
  pulseCount++;
  portEXIT_CRITICAL_ISR(&mux);
}

// ─── SPIFFS — Cola offline ─────────────────────────────────────────────────

#define OFFLINE_FILE "/offline_queue.jsonl"
#define MAX_OFFLINE_RECORDS 500

void saveOffline(const String& json) {
  File f = SPIFFS.open(OFFLINE_FILE, FILE_APPEND);
  if (!f) { Serial.println("[SPIFFS] Error abriendo archivo"); return; }
  f.println(json);
  f.close();
  pendingRecords++;
  Serial.printf("[SPIFFS] Guardado offline. Pendientes: %u\n", pendingRecords);
}

void countPending() {
  if (!SPIFFS.exists(OFFLINE_FILE)) { pendingRecords = 0; return; }
  File f = SPIFFS.open(OFFLINE_FILE, FILE_READ);
  pendingRecords = 0;
  while (f.available()) {
    f.readStringUntil('\n');
    pendingRecords++;
  }
  f.close();
}

bool flushOffline() {
  if (!SPIFFS.exists(OFFLINE_FILE)) return true;
  File f = SPIFFS.open(OFFLINE_FILE, FILE_READ);
  if (!f) return false;

  bool allOk = true;
  while (f.available()) {
    String line = f.readStringUntil('\n');
    line.trim();
    if (line.length() == 0) continue;
    if (!sendHttp(line)) { allOk = false; break; }
    delay(200);
  }
  f.close();

  if (allOk) {
    SPIFFS.remove(OFFLINE_FILE);
    pendingRecords = 0;
    Serial.println("[SPIFFS] Cola offline vaciada y sincronizada.");
  }
  return allOk;
}

// ─── HTTP POST ────────────────────────────────────────────────────────────

bool sendHttp(const String& json) {
  if (!networkReady) return false;

  if (!gsmClient.connect(API_HOST, API_PORT)) {
    Serial.println("[HTTP] No se pudo conectar al servidor");
    return false;
  }

  String req = "POST " + String(API_PATH) + " HTTP/1.1\r\n"
    "Host: " + String(API_HOST) + "\r\n"
    "Content-Type: application/json\r\n"
    "X-Api-Key: " + String(API_KEY) + "\r\n"
    "Content-Length: " + String(json.length()) + "\r\n"
    "Connection: close\r\n\r\n"
    + json;

  gsmClient.print(req);

  unsigned long t = millis();
  String resp = "";
  while (millis() - t < 8000) {
    while (gsmClient.available()) resp += (char)gsmClient.read();
  }
  gsmClient.stop();

  bool ok = resp.indexOf("200") > 0 || resp.indexOf("201") > 0;
  if (!ok) Serial.println("[HTTP] Respuesta: " + resp.substring(0, 100));
  return ok;
}

// ─── Construcción del payload JSON ────────────────────────────────────────

String buildPayload(const char* eventType, float liters) {
  StaticJsonDocument<512> doc;
  doc["device_id"]     = DEVICE_ID;
  doc["event"]         = eventType;
  doc["liters_delta"]  = roundf(liters * 100) / 100.0f;
  doc["total_liters"]  = roundf(totalLitersSession * 100) / 100.0f;
  doc["lat"]           = gpsValid ? gpsLat  : 0.0f;
  doc["lng"]           = gpsValid ? gpsLng  : 0.0f;
  doc["speed_kmh"]     = gpsValid ? gpsSpeed : 0.0f;
  doc["altitude_m"]    = gpsValid ? gpsAlt   : 0.0f;
  doc["gps_sats"]      = gpsSats;
  doc["gps_valid"]     = gpsValid;
  doc["ts"]            = millis() / 1000;  // segundos uptime; backend debe agregar epoch real
  String out;
  serializeJson(doc, out);
  return out;
}

// ─── GPS — Solicitar posición vía AT ──────────────────────────────────────

void updateGPS() {
  // A7670G: habilitar GPS y leer posición
  modem.sendAT("+CGPSINF=0");
  String resp = modem.stream.readStringUntil('\n');
  // Formato: +CGPSINF: <mode>,<lat>,<lon>,<alt>,<speed>,<course>,<fix>,<sats>,...
  if (resp.startsWith("+CGPSINF:")) {
    // Parse CSV
    resp.remove(0, 9); // quitar "+CGPSINF:"
    int i = 0; float vals[8] = {};
    char* tok = strtok((char*)resp.c_str(), ",");
    while (tok && i < 8) { vals[i++] = atof(tok); tok = strtok(nullptr, ","); }
    if (vals[6] > 0) {  // fix
      gpsLat   = vals[1];
      gpsLng   = vals[2];
      gpsAlt   = vals[3];
      gpsSpeed = vals[4];
      gpsSats  = (uint8_t)vals[7];
      gpsValid = true;
    } else {
      gpsValid = false;
    }
  }
}

// ─── Setup ────────────────────────────────────────────────────────────────

void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n=== VeriDisel v1.0 ===");

  pinMode(LED_PIN, OUTPUT);
  pinMode(FLOW_SENSOR_PIN, INPUT);  // Usar resistencia pull-up externa de 10kΩ a 3.3V
  attachInterrupt(digitalPinToInterrupt(FLOW_SENSOR_PIN), onFlowPulse, FALLING);

  // SPIFFS
  if (!SPIFFS.begin(true)) {
    Serial.println("[SPIFFS] Error al montar. Formateando...");
    SPIFFS.format();
    SPIFFS.begin(true);
  }
  countPending();
  Serial.printf("[SPIFFS] Registros pendientes: %u\n", pendingRecords);

  // Modem A7670G
  Serial.println("[MODEM] Encendiendo...");
  pinMode(MODEM_POWER_ON, OUTPUT);
  digitalWrite(MODEM_POWER_ON, HIGH);
  delay(100);
  pinMode(MODEM_PWRKEY, OUTPUT);
  digitalWrite(MODEM_PWRKEY, LOW);
  delay(1200);
  digitalWrite(MODEM_PWRKEY, HIGH);
  delay(2000);

  modemSerial.begin(115200, SERIAL_8N1, MODEM_RX_PIN, MODEM_TX_PIN);
  delay(3000);

  Serial.println("[MODEM] Inicializando TinyGSM...");
  if (!modem.init()) {
    Serial.println("[MODEM] Error de inicialización. Continuando en modo offline.");
    modemReady = false;
  } else {
    modemReady = true;
    Serial.print("[MODEM] Modelo: "); Serial.println(modem.getModemInfo());

    // Habilitar GPS interno del A7670G
    modem.sendAT("+CGPS=1,1");
    modem.waitResponse(3000);
    Serial.println("[GPS] GPS habilitado");

    // Conectar a red LTE
    Serial.printf("[MODEM] Conectando a APN: %s\n", APN);
    if (!modem.gprsConnect(APN, APN_USER, APN_PASS)) {
      Serial.println("[MODEM] Sin conexión GPRS. Modo offline.");
      networkReady = false;
    } else {
      networkReady = true;
      Serial.print("[MODEM] IP: "); Serial.println(modem.localIP());
      flushOffline();
    }
  }

  lastSendTime = millis();
  Serial.println("[SETUP] Listo. Monitoreando sensor de flujo...");
}

// ─── Loop principal ───────────────────────────────────────────────────────

void loop() {
  unsigned long now = millis();

  // ── Leer pulsos acumulados (atómico) ──
  portENTER_CRITICAL(&mux);
  uint32_t pulses = pulseCount;
  pulseCount = 0;
  portEXIT_CRITICAL(&mux);

  float newLiters = (float)pulses / FLOW_K_FACTOR;

  if (newLiters > 0.0001f) {
    totalLitersSession += newLiters;
    flowEventLiters    += newLiters;
    lastFlowPulse       = now;

    if (!flowEventActive) {
      flowEventActive = true;
      flowEventStart  = now;
      Serial.println("[FLOW] Inicio de evento de flujo");
      updateGPS();  // Capturar posición al inicio del evento
    }
  }

  // ── Detectar fin de evento de flujo (inactividad) ──
  if (flowEventActive && (now - lastFlowPulse > FLOW_IDLE_MS)) {
    flowEventActive = false;
    if (flowEventLiters >= FLOW_MIN_LITERS) {
      Serial.printf("[FLOW] Evento cerrado: %.2f L en %lu s\n",
        flowEventLiters, (now - flowEventStart) / 1000);

      String json = buildPayload("fuel_event", flowEventLiters);
      if (networkReady && sendHttp(json)) {
        Serial.println("[HTTP] Evento enviado OK");
      } else {
        saveOffline(json);
      }
    }
    flowEventLiters = 0.0f;
  }

  // ── Telemetría periódica ──
  if (now - lastSendTime >= SEND_INTERVAL_MS) {
    lastSendTime = now;

    updateGPS();

    // Verificar conectividad LTE
    if (modemReady && !networkReady) {
      if (modem.isGprsConnected()) {
        networkReady = true;
        flushOffline();
      } else {
        modem.gprsConnect(APN, APN_USER, APN_PASS);
        networkReady = modem.isGprsConnected();
      }
    }

    float delta = totalLitersSession - lastSentLiters;
    String json = buildPayload("telemetry", delta);
    lastSentLiters = totalLitersSession;

    if (networkReady && sendHttp(json)) {
      digitalWrite(LED_PIN, HIGH); delay(100); digitalWrite(LED_PIN, LOW);
    } else {
      saveOffline(json);
    }

    Serial.printf("[STATUS] Litros sesión: %.2f | GPS: %s | Red: %s | Pending: %u\n",
      totalLitersSession,
      gpsValid ? "OK" : "Sin fix",
      networkReady ? "LTE" : "Offline",
      pendingRecords
    );
  }

  delay(50);
}
