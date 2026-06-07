// Diesel price reference MX (approximate)
export const DIESEL_PRICE_MX = 19.0 // MXN per liter

export function fuelPercent(truck) {
  return Math.round((truck.currentFuel / truck.fuelCapacity) * 100)
}

export function estimatedRange(truck) {
  return Math.round(truck.currentFuel * truck.consumption)
}

// Adjusted consumption by cargo weight (heavier = worse economy)
// Base consumption is at ~20,000 kg; ±0.1 km/L per 5,000 kg delta
export function adjustedConsumption(baseLperKm, cargoKg) {
  const baseKg = 20000
  const delta = (cargoKg - baseKg) / 5000
  return Math.max(1, baseLperKm - delta * 0.1)
}

export function expectedFuelBurn(km, consumption) {
  return km / consumption
}

export function severityColor(severity) {
  if (severity === 'high')   return 'var(--red)'
  if (severity === 'medium') return 'var(--amber)'
  return 'var(--blue)'
}

export function statusLabel(status) {
  const m = { moving: 'En ruta', stopped: 'Detenido', alert: 'Alerta', idle: 'En base' }
  return m[status] || status
}

export function statusChip(status) {
  const m = { moving: 'chip-green', stopped: 'chip-gray', alert: 'chip-red', idle: 'chip-blue' }
  return m[status] || 'chip-gray'
}

export function formatLiters(n) {
  return `${n.toLocaleString('es-MX', { maximumFractionDigits: 1 })} L`
}

export function formatKm(n) {
  return `${n.toLocaleString('es-MX', { maximumFractionDigits: 0 })} km`
}

export function formatTs(ts) {
  return new Date(ts).toLocaleString('es-MX', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

export function mxnFormat(n) {
  return n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
}
