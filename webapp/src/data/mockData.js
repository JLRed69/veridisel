// ─── Mock data for VeriDisel demo ───────────────────────────────────────────

export const DRIVERS = [
  { id: 'd1', name: 'Carlos Mendoza', phone: '55-1234-5678' },
  { id: 'd2', name: 'Roberto Jiménez', phone: '55-9876-5432' },
  { id: 'd3', name: 'Miguel Ángel Torres', phone: '55-5555-1111' },
  { id: 'd4', name: 'Juan Pablo Reyes', phone: '55-3333-2222' },
]

export const TRUCKS = [
  {
    id: 'tk1',
    deviceId: 'VD-001',
    name: 'Kenworth T680',
    plate: 'ABC-12-34',
    fuelCapacity: 600,    // litros
    consumption: 3.8,     // km/L promedio
    currentFuel: 412,
    status: 'moving',
    currentDriverId: 'd1',
  },
  {
    id: 'tk2',
    deviceId: 'VD-002',
    name: 'Freightliner Cascadia',
    plate: 'XYZ-56-78',
    fuelCapacity: 550,
    consumption: 3.5,
    currentFuel: 183,
    status: 'stopped',
    currentDriverId: 'd2',
  },
  {
    id: 'tk3',
    deviceId: 'VD-003',
    name: 'Volvo FH',
    plate: 'MNO-90-12',
    fuelCapacity: 700,
    consumption: 4.1,
    currentFuel: 58,
    status: 'alert',
    currentDriverId: 'd3',
  },
  {
    id: 'tk4',
    deviceId: 'VD-004',
    name: 'International LT',
    plate: 'PQR-34-56',
    fuelCapacity: 500,
    consumption: 3.2,
    currentFuel: 490,
    status: 'idle',
    currentDriverId: null,
  },
]

// Route waypoints for tk1 — CDMX → Puebla corridor
const now = Date.now()
const H = 3600000

export const ROUTES = {
  tk1: {
    truckId: 'tk1',
    startTime: now - 8 * H,
    totalKm: 214,
    cargoWeight: 22000, // kg
    waypoints: [
      { lat: 19.4326, lng: -99.1332, ts: now - 8*H, fuel: 580, speed: 0 },
      { lat: 19.3800, lng: -98.9500, ts: now - 7*H, fuel: 542, speed: 78 },
      { lat: 19.3100, lng: -98.7800, ts: now - 6*H, fuel: 503, speed: 82 },
      // Fuel event — gasolinera en Río Frío
      { lat: 19.2870, lng: -98.6820, ts: now - 5.5*H, fuel: 650, speed: 0,
        fuelEvent: { liters: 148, type: 'refuel', place: 'Gasolinera Río Frío', verified: true } },
      { lat: 19.2400, lng: -98.5500, ts: now - 4.5*H, fuel: 612, speed: 85 },
      { lat: 19.2000, lng: -98.4200, ts: now - 3.5*H, fuel: 574, speed: 79 },
      // Fuel event — lugar sospechoso
      { lat: 19.1750, lng: -98.3000, ts: now - 3*H, fuel: 480, speed: 0,
        fuelEvent: { liters: 45, type: 'drain', place: 'Zona despoblada — Km 94', verified: false } },
      { lat: 19.1400, lng: -98.2000, ts: now - 2*H, fuel: 451, speed: 72 },
      { lat: 19.0700, lng: -98.1500, ts: now - 1*H, fuel: 430, speed: 68 },
      { lat: 19.0414, lng: -98.2063, ts: now - 0.2*H, fuel: 412, speed: 45 },
    ],
  },
  tk2: {
    truckId: 'tk2',
    startTime: now - 5 * H,
    totalKm: 87,
    cargoWeight: 18000,
    waypoints: [
      { lat: 20.9674, lng: -89.6237, ts: now - 5*H, fuel: 320, speed: 0 },
      { lat: 20.8900, lng: -89.5500, ts: now - 4*H, fuel: 291, speed: 65 },
      { lat: 20.8200, lng: -89.4800, ts: now - 3*H, fuel: 263, speed: 70 },
      // Refuel event
      { lat: 20.7500, lng: -89.4100, ts: now - 2.5*H, fuel: 383, speed: 0,
        fuelEvent: { liters: 120, type: 'refuel', place: 'Gasolinera Total Mérida Sur', verified: true } },
      { lat: 20.7000, lng: -89.3800, ts: now - 1.5*H, fuel: 245, speed: 55 },
      { lat: 20.6700, lng: -89.3500, ts: now - 0.5*H, fuel: 183, speed: 0 },
    ],
  },
  tk3: {
    truckId: 'tk3',
    startTime: now - 12 * H,
    totalKm: 340,
    cargoWeight: 24000,
    waypoints: [
      { lat: 25.6866, lng: -100.3161, ts: now - 12*H, fuel: 680, speed: 0 },
      { lat: 25.5000, lng: -100.1000, ts: now - 10*H, fuel: 590, speed: 88 },
      { lat: 25.3000, lng: -99.8000, ts: now - 8*H, fuel: 498, speed: 90 },
      // Suspicious drain
      { lat: 25.1800, lng: -99.6500, ts: now - 7*H, fuel: 320, speed: 0,
        fuelEvent: { liters: 178, type: 'drain', place: 'Carretera despoblada — Sin registro', verified: false } },
      { lat: 25.0000, lng: -99.4000, ts: now - 5*H, fuel: 210, speed: 75 },
      { lat: 24.8000, lng: -99.1500, ts: now - 3*H, fuel: 130, speed: 65 },
      { lat: 24.6800, lng: -98.9000, ts: now - 1*H, fuel: 58, speed: 30 },
    ],
  },
}

export const FUEL_HISTORY = [
  {
    id: 'fh1', truckId: 'tk1', driverId: 'd1', date: now - 8 * H,
    litersLoaded: 148, littersExpected: 148, delta: 0,
    kmAtLoad: 87340, kmEstimated: 562, place: 'Gasolinera Río Frío',
    lat: 19.2870, lng: -98.6820, verified: true,
    invoiceAmount: 2812, invoiceLiters: 148,
  },
  {
    id: 'fh2', truckId: 'tk1', driverId: 'd1', date: now - 3 * H,
    litersLoaded: 45, littersExpected: 0, delta: -45,
    kmAtLoad: 87427, kmEstimated: 0, place: 'Zona sospechosa Km 94',
    lat: 19.1750, lng: -98.3000, verified: false,
    invoiceAmount: 0, invoiceLiters: 0,
  },
  {
    id: 'fh3', truckId: 'tk2', driverId: 'd2', date: now - 2.5 * H,
    litersLoaded: 120, littersExpected: 130, delta: -10,
    kmAtLoad: 52100, kmEstimated: 420, place: 'Gasolinera Total Mérida Sur',
    lat: 20.7500, lng: -89.4100, verified: true,
    invoiceAmount: 2600, invoiceLiters: 130,
  },
  {
    id: 'fh4', truckId: 'tk3', driverId: 'd3', date: now - 7 * H,
    litersLoaded: 0, littersExpected: 0, delta: -178,
    kmAtLoad: 98760, kmEstimated: 0, place: 'Carretera despoblada sin registro',
    lat: 25.1800, lng: -99.6500, verified: false,
    invoiceAmount: 0, invoiceLiters: 0,
  },
]

export const ALERTS = [
  {
    id: 'al1', truckId: 'tk3', type: 'drain', severity: 'high',
    message: '178 L extraídos en zona no autorizada', ts: now - 7 * H, read: false,
  },
  {
    id: 'al2', truckId: 'tk2', type: 'shortfill', severity: 'medium',
    message: 'Factura indica 130 L pero sensor detectó 120 L (−10 L)', ts: now - 2.5 * H, read: false,
  },
  {
    id: 'al1b', truckId: 'tk1', type: 'drain', severity: 'high',
    message: '45 L extraídos en Km 94 fuera de gasolinera', ts: now - 3 * H, read: true,
  },
  {
    id: 'al3', truckId: 'tk3', type: 'lowfuel', severity: 'low',
    message: 'Nivel de combustible bajo: 58 L (8.3%)', ts: now - 30 * 60000, read: false,
  },
]
