import React, { useState } from 'react'
import { TRUCKS, ROUTES, DRIVERS } from '../data/mockData.js'
import { fuelPercent, formatLiters, formatTs, estimatedRange } from '../utils/fuel.js'
import RouteMap from './RouteMap.jsx'
import FuelChart from './FuelChart.jsx'
import FuelTank from './FuelTank.jsx'

const WEIGHT_OPTIONS = [
  { label: 'Vacío', kg: 0 },
  { label: '5 ton', kg: 5000 },
  { label: '10 ton', kg: 10000 },
  { label: '15 ton', kg: 15000 },
  { label: '20 ton', kg: 20000 },
  { label: '25 ton', kg: 25000 },
  { label: '30 ton', kg: 30000 },
]

export default function RoutesPage({ selectedTruck: initTruck, isMobile }) {
  const [truck, setTruck] = useState(initTruck || TRUCKS[0])
  const [driverId, setDriverId] = useState(truck.currentDriverId || '')
  const [cargoKg, setCargoKg] = useState(20000)
  const [mobileTab, setMobileTab] = useState('map') // 'map' | 'stats' | 'chart'

  const route = ROUTES[truck.id]
  const driver = DRIVERS.find(d => d.id === driverId)
  const pct = fuelPercent(truck)
  const range = estimatedRange(truck)

  const fuelEvents = route?.waypoints.filter(w => w.fuelEvent) || []
  const drains = fuelEvents.filter(e => e.fuelEvent.type === 'drain')
  const refuels = fuelEvents.filter(e => e.fuelEvent.type === 'refuel')

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {/* Selectores compactos */}
        <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8, background: 'var(--bg2)', borderBottom: '1px solid var(--border)' }}>
          <select value={truck.id} onChange={e => {
            const t = TRUCKS.find(x => x.id === e.target.value)
            setTruck(t); setDriverId(t.currentDriverId || '')
          }} style={{ width: '100%' }}>
            {TRUCKS.map(t => <option key={t.id} value={t.id}>{t.name} · {t.plate}</option>)}
          </select>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <select value={driverId} onChange={e => setDriverId(e.target.value)}>
              <option value="">— Chofer —</option>
              {DRIVERS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
            <select value={cargoKg} onChange={e => setCargoKg(Number(e.target.value))}>
              {WEIGHT_OPTIONS.map(w => <option key={w.kg} value={w.kg}>{w.label}</option>)}
            </select>
          </div>
        </div>

        {/* Tabs de contenido */}
        <div style={{ display: 'flex', background: 'var(--bg2)', borderBottom: '1px solid var(--border)' }}>
          {[['map','🗺 Mapa'], ['stats','⛽ Tanque'], ['chart','📈 Gráfica']].map(([id, label]) => (
            <button key={id} onClick={() => setMobileTab(id)} style={{
              flex: 1, padding: '10px 4px', border: 'none', fontSize: 12, fontWeight: mobileTab === id ? 700 : 400,
              background: 'none',
              color: mobileTab === id ? 'var(--amber)' : 'var(--text2)',
              borderBottom: `2px solid ${mobileTab === id ? 'var(--amber)' : 'transparent'}`,
            }}>{label}</button>
          ))}
        </div>

        {/* Mapa */}
        {mobileTab === 'map' && (
          <div>
            {route
              ? <RouteMap route={route} height={window.innerHeight - 280} />
              : <div style={{ height: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>Sin ruta</div>
            }
            {/* Eventos sobre el mapa */}
            {fuelEvents.length > 0 && (
              <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                {fuelEvents.map((wp, i) => {
                  const fe = wp.fuelEvent
                  const isDrain = fe.type === 'drain'
                  return (
                    <div key={i} style={{
                      padding: '10px 12px', borderRadius: 8,
                      background: isDrain ? 'rgba(232,75,75,.1)' : 'rgba(242,169,59,.1)',
                      border: `1px solid ${isDrain ? 'rgba(232,75,75,.3)' : 'rgba(242,169,59,.3)'}`,
                      display: 'flex', gap: 10, alignItems: 'center',
                    }}>
                      <span style={{ fontSize: 20 }}>{isDrain ? '⚠' : '⛽'}</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: isDrain ? 'var(--red)' : 'var(--amber)' }}>
                          {isDrain ? 'Extracción' : 'Carga'}: {fe.liters}L
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text2)' }}>{fe.place}</div>
                        <div style={{ fontSize: 11, color: fe.verified ? 'var(--green)' : 'var(--red)' }}>
                          {fe.verified ? '✓ Gasolinera verificada' : '✗ Sin verificar'}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Stats / Tanque */}
        {mobileTab === 'stats' && (
          <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Tanque + datos */}
            <div className="card" style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              <FuelTank percent={pct} size={130} />
              <div style={{ flex: 1 }}>
                {[
                  ['Litros actuales', formatLiters(truck.currentFuel), null],
                  ['Capacidad', formatLiters(truck.fuelCapacity), null],
                  ['Autonomía', `~${range} km`, 'var(--green)'],
                  ['Chofer', driver?.name || '—', null],
                  ['Carga', `${(cargoKg/1000).toFixed(0)} ton`, null],
                ].map(([l, v, c]) => (
                  <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                    <span style={{ color: 'var(--text2)' }}>{l}</span>
                    <span style={{ fontWeight: 600, color: c || 'var(--text)' }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Resumen del viaje */}
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 14 }}>Resumen del viaje</div>
              {[
                ['Inicio', route ? formatTs(route.startTime) : '—', null],
                ['Km recorridos', route ? `${route.totalKm} km` : '—', null],
                ['Cargas detectadas', `${refuels.length}`, 'var(--amber)'],
                ['Extracciones', `${drains.length}`, drains.length > 0 ? 'var(--red)' : 'var(--green)'],
              ].map(([l, v, c]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                  <span style={{ color: 'var(--text2)' }}>{l}</span>
                  <span style={{ fontWeight: 600, color: c || 'var(--text)' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Gráfica */}
        {mobileTab === 'chart' && (
          <div style={{ padding: '14px' }}>
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: 14, fontSize: 14 }}>Nivel durante la ruta</div>
              {route
                ? <FuelChart waypoints={route.waypoints} capacity={truck.fuelCapacity} />
                : <div style={{ padding: 40, textAlign: 'center', color: 'var(--text3)' }}>Sin datos</div>
              }
            </div>
          </div>
        )}
      </div>
    )
  }

  // ── Desktop layout (sin cambios) ──
  return (
    <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Ruta en tiempo real</h1>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select value={truck.id} onChange={e => {
            const t = TRUCKS.find(x => x.id === e.target.value)
            setTruck(t); setDriverId(t.currentDriverId || '')
          }} style={{ minWidth: 180 }}>
            {TRUCKS.map(t => <option key={t.id} value={t.id}>{t.name} · {t.plate}</option>)}
          </select>
          <select value={driverId} onChange={e => setDriverId(e.target.value)} style={{ minWidth: 160 }}>
            <option value="">— Sin chofer —</option>
            {DRIVERS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
          <select value={cargoKg} onChange={e => setCargoKg(Number(e.target.value))} style={{ minWidth: 110 }}>
            {WEIGHT_OPTIONS.map(w => <option key={w.kg} value={w.kg}>{w.label}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20 }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span style={{ fontWeight: 600 }}>{truck.name}</span>
              <span style={{ color: 'var(--text2)', fontSize: 12, marginLeft: 8 }}>{truck.plate}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text2)' }}>
              {route ? `${route.totalKm.toLocaleString('es-MX')} km recorridos` : 'Sin ruta activa'}
            </div>
          </div>
          {route ? <RouteMap route={route} height={380} /> : (
            <div style={{ height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text3)' }}>
              Sin ruta disponible
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            <FuelTank percent={pct} size={140} />
            <div style={{ width: '100%' }}>
              {[['Litros', formatLiters(truck.currentFuel)], ['Capacidad', formatLiters(truck.fuelCapacity)], ['Autonomía', `~${range} km`]].map(([l, v]) => (
                <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 12, color: 'var(--text2)' }}>{l}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 12, fontSize: 13 }}>Viaje</div>
            {[
              ['Chofer', driver?.name || '—'],
              ['Carga', `${(cargoKg/1000).toFixed(0)} ton`],
              ['Salida', route ? formatTs(route.startTime) : '—'],
              ...(refuels.length > 0 ? [['Cargas', `${refuels.length} registradas`]] : []),
              ...(drains.length > 0 ? [['⚠ Extracciones', `${drains.length} detectadas`]] : []),
            ].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 12, color: 'var(--text2)' }}>{l}</span>
                <span style={{ fontSize: 13, fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>

          {fuelEvents.length > 0 && (
            <div className="card">
              <div style={{ fontWeight: 600, marginBottom: 10, fontSize: 13 }}>Eventos</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {fuelEvents.map((wp, i) => {
                  const fe = wp.fuelEvent
                  const isDrain = fe.type === 'drain'
                  return (
                    <div key={i} style={{
                      padding: '8px 10px', borderRadius: 7,
                      background: isDrain ? 'rgba(232,75,75,.08)' : 'rgba(242,169,59,.08)',
                      border: `1px solid ${isDrain ? 'rgba(232,75,75,.2)' : 'rgba(242,169,59,.2)'}`,
                    }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: isDrain ? 'var(--red)' : 'var(--amber)' }}>
                        {isDrain ? '⚠ Extracción' : '⛽ Carga'} · {fe.liters}L
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{fe.place}</div>
                      <div style={{ fontSize: 11, color: fe.verified ? 'var(--green)' : 'var(--red)', marginTop: 2 }}>
                        {fe.verified ? '✓ Verificada' : '✗ Sin verificar'}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {route && (
        <div className="card">
          <div style={{ fontWeight: 600, marginBottom: 14 }}>Nivel de combustible durante la ruta</div>
          <FuelChart waypoints={route.waypoints} capacity={truck.fuelCapacity} />
        </div>
      )}
    </div>
  )
}
