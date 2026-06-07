# VeriDisel 🚛

**Sistema de monitoreo de combustible para detección de robo (huachicol) en flota de camiones.**

Combina un sensor de flujo conectado a un ESP32 con GPS y comunicación LTE para registrar cada carga de diesel con posición GPS verificable, detectar extracciones no autorizadas y comparar contra facturas.

---

## Estructura del proyecto

```
VeriDisel/
├── webapp/          # App web React (dashboard, mapa, historial, alertas)
├── firmware/        # Código ESP32 para TTGO T-A7670G
└── docs/            # Documentación adicional
```

## Webapp

### Instalación y desarrollo

```bash
cd webapp
npm install
npm run dev
```

### Build para producción

```bash
npm run build
# Sirve los archivos de dist/ con cualquier servidor estático
```

### Características

- **Dashboard** — KPIs de flota, alertas en tiempo real
- **Unidades** — Gestión de camiones y dispositivos ESP32
- **Rutas** — Mapa interactivo con ruta GPS, nivel de combustible animado, eventos marcados
- **Historial** — Tabla de cargas vs facturas con cálculo de diferencias
- **Alertas** — Centro de notificaciones con prioridades
- **Configuración** — APN, API key, calibración del sensor, geocercas

## Firmware ESP32

Ver [`firmware/README.md`](firmware/README.md) para instrucciones de instalación y calibración.

### Hardware

- **Placa:** TTGO T-A7670G (ESP32 + A7670G LTE Cat-1 + GPS integrado)
- **Sensor:** OF05ZAT (sensor de flujo por engranajes)

## Integración

El ESP32 envía datos JSON vía HTTP POST a:

```
POST https://api.veridisel.io/v1/ingest
X-Api-Key: <tu_clave>
```

Para desarrollo local puedes crear un endpoint de prueba con cualquier servidor (Express, FastAPI, etc.) y apuntar `API_HOST` al IP de tu laptop en la red local.

## Detección de eventos

| Evento | Descripción | Alerta |
|---|---|---|
| `fuel_event` | Flujo detectado por sensor | Carga o extracción |
| Gasolinera no verificada | Carga fuera de geocerca | Alta |
| Diferencia vs factura | Sensor < litros facturados | Media |
| Nivel crítico | < 20% de capacidad | Baja |

## Roadmap

- [ ] Sensor de nivel de tanque (ultrasonido o presión)
- [ ] App móvil (React Native)
- [ ] Backend con base de datos (PostgreSQL + TimescaleDB)
- [ ] Detección de adulteración de diesel (sensor de densidad)
- [ ] Integración con CFDI / facturas electrónicas SAT

---

Desarrollado con ❤️ para combatir el huachicol en México.
