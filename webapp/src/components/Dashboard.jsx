import React from 'react'
import { TRUCKS, ALERTS, FUEL_HISTORY } from '../data/mockData.js'
import { fuelPercent, formatLiters, formatTs, mxnFormat } from '../utils/fuel.js'
import TruckCard from './TruckCard.jsx'

function KpiCard({ label, value, sub, accent, icon }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{
        width: 40, height: 40, borderRadius: 10, flexShrink: 0,
        background: `${accent}1A`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18,
      }}>{icon}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 10, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '.4px', whiteSpace: 'nowrap' }}>{label}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: accent, lineHeight: 1.2 }}>{value}</div>
        {sub && <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1, whiteSpace: 'nowrap' }}>{sub}</div>}
      </div>
    </div>
  )
}

export default function Dashboard({ setPage, setSelectedTruck, isMobile }) {
  const unread = ALERTS.filter(a => !a.read)
  const totalFuel = TRUCKS.reduce((s, t) => s + t.currentFuel, 0)
  const critical = TRUCKS.filter(t => fuelPercent(t) < 20)
  const suspicious = FUEL_HISTORY.filter(f => f.delta < 0)
  const lostLiters = suspicious.reduce((s, f) => s + Math.abs(f.delta), 0)

  return (
    <div className="page-content">
      {/* Header — solo desktop (mobile usa MobileHeader) */}
      {!isMobile && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700 }}>Panel de Control</h1>
            <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>
              {new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
          {unread.length > 0 && (
            <button onClick={() => setPage('alerts')} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(232,75,75,.12)', border: '1px solid rgba(232,75,75,.3)',
              borderRadius: 8, padding: '8px 14px', color: 'var(--red)', fontSize: 13, fontWeight: 600,
            }}>
              ⚠ {unread.length} {unread.length === 1 ? 'alerta' : 'alertas'} sin leer
            </button>
          )}
        </div>
      )}

      {/* Alerta móvil */}
      {isMobile && unread.length > 0 && (
        <button onClick={() => setPage('alerts')} style={{
          display: 'flex', alignItems: 'center', gap: 8, width: '100%',
          background: 'rgba(232,75,75,.12)', border: '1px solid rgba(232,75,75,.3)',
          borderRadius: 10, padding: '10px 14px', color: 'var(--red)', fontSize: 13, fontWeight: 600,
        }}>
          <span style={{ fontSize: 16 }}>⚠</span>
          {unread.length} {unread.length === 1 ? 'alerta' : 'alertas'} sin leer — toca para ver
          <span style={{ marginLeft: 'auto' }}>→</span>
        </button>
      )}

      {/* KPIs */}
      <div className="grid-4">
        <KpiCard label="Unidades activas" value={TRUCKS.filter(t => t.status === 'moving').length} sub={`de ${TRUCKS.length} registradas`} accent="#43D08A" icon="🚛" />
        <KpiCard label="Combustible total" value={formatLiters(totalFuel)} sub="flota completa" accent="#4B9EE8" icon="⛽" />
        <KpiCard label="Litros sospechosos" value={formatLiters(lostLiters)} sub={`${suspicious.length} eventos`} accent="#E84B4B" icon="⚠" />
        <KpiCard label="Unidades críticas" value={critical.length} sub="nivel < 20%" accent={critical.length > 0 ? '#E84B4B' : '#43D08A'} icon="🔴" />
      </div>

      {/* Trucks */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h2 style={{ fontSize: isMobile ? 15 : 16, fontWeight: 700 }}>Unidades</h2>
          <button onClick={() => setPage('trucks')} style={{ background: 'none', border: 'none', color: 'var(--amber)', fontSize: 13 }}>
            Ver todas →
          </button>
        </div>
        <div className="grid-2">
          {TRUCKS.map(tk => (
            <TruckCard
              key={tk.id} truck={tk}
              onClick={t => { setSelectedTruck(t); setPage('routes') }}
              selected={false}
              compact={isMobile}
            />
          ))}
        </div>
      </div>

      {/* Alertas recientes */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <h2 style={{ fontSize: isMobile ? 15 : 16, fontWeight: 700 }}>Alertas recientes</h2>
          <button onClick={() => setPage('alerts')} style={{ background: 'none', border: 'none', color: 'var(--amber)', fontSize: 13 }}>
            Ver todas →
          </button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {ALERTS.slice(0, isMobile ? 3 : 4).map(a => {
            const truck = TRUCKS.find(t => t.id === a.truckId)
            const sev = { high: '#E84B4B', medium: '#F2A93B', low: '#4B9EE8' }[a.severity]
            return (
              <div key={a.id} style={{
                display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 12px',
                background: 'var(--bg3)', borderRadius: 8,
                borderLeft: `3px solid ${sev}`,
                opacity: a.read ? 0.55 : 1,
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 3, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{truck?.name}</span>
                    {!a.read && <span className="chip chip-red" style={{ fontSize: 10 }}>Nuevo</span>}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.4 }}>{a.message}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{formatTs(a.ts)}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
