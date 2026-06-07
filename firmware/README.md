# VeriDisel — Firmware ESP32

## Hardware requerido

| Componente | Especificación |
|---|---|
| Placa | TTGO T-A7670G |
| Sensor de flujo | OF05ZAT (engranajes, salida de pulsos) |
| SIM Card | Telcel, AT&T o Movistar (datos LTE) |

## Conexiones

```
ESP32 GPIO34  →  OF05ZAT (señal de pulsos)
3.3V          →  OF05ZAT VCC
GND           →  OF05ZAT GND
                 Resistencia 10kΩ entre GPIO34 y 3.3V (pull-up externo)
```

> **Nota:** GPIO34 en ESP32 es solo entrada y no tiene pull-up interno. Se debe colocar una resistencia externa de 10kΩ entre el pin y 3.3V.

## Configuración previa

1. Editar `veridisel_esp32.ino`:
   - `DEVICE_ID` — ID único por camión (ej: `"VD-001"`)
   - `API_KEY` — clave de tu instancia del servidor VeriDisel
   - `APN` — según tu operador en México:
     - Telcel: `"internet.itelcel.com"`
     - AT&T MX: `"internet"`
     - Movistar MX: `"internet.movistar.mx"`
   - `FLOW_K_FACTOR` — calibrar físicamente (ver abajo)

2. Insertar SIM con datos activos y antenas GPS + LTE conectadas.

## Calibración del sensor OF05ZAT

1. Conectar el sensor en línea con la manguera de diesel.
2. Abrir el Monitor Serial (115200 baud).
3. Pasar exactamente **1 litro** de líquido y contar los pulsos reportados.
4. Actualizar `FLOW_K_FACTOR` con ese valor.
5. Típicamente: **450 pulsos/L** ±10%.

## Compilar y flashear

**Usando PlatformIO (recomendado):**
```bash
cd firmware/veridisel_esp32
pio run --target upload
pio device monitor
```

**Usando Arduino IDE:**
1. Instalar board "ESP32 by Espressif" en Board Manager.
2. Instalar librerías: `TinyGSM`, `ArduinoJson`.
3. Seleccionar board: `ESP32 Dev Module`.
4. Abrir `veridisel_esp32.ino` y flashear.

## Flujo de operación

```
Arranque → Init modem → Conectar LTE → Flush offline queue
    ↓
Loop cada 50ms:
  - Leer pulsos ISR → convertir a litros
  - Detectar inicio/fin de evento de flujo
  - Cada evento cerrado → HTTP POST (o guardar en SPIFFS)
  - Cada 30s → telemetría periódica + actualizar GPS
  - Si recupera red → sincronizar cola offline
```

## Estructura del payload JSON

```json
{
  "device_id": "VD-001",
  "event": "fuel_event",       // o "telemetry"
  "liters_delta": 148.23,
  "total_liters": 592.10,
  "lat": 19.2870,
  "lng": -98.6820,
  "speed_kmh": 0.0,
  "altitude_m": 2340.5,
  "gps_sats": 8,
  "gps_valid": true,
  "ts": 3600
}
```
