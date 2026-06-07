import React, { useState } from 'react'
import { FUEL_HISTORY, TRUCKS, DRIVERS } from '../data/mockData.js'
import { formatTs, formatLiters, mxnFormat } from '../utils/fuel.js'

export default function HistoryPage({ isMobile }) {
  const [filter, setFilter] = useState('all')
  const rows = FUEL_HISTORY.filter(r => {
    if (filter === 'alerts') return r.delta < 0
    if (filter === 'refuels') return r.litersLoaded > 0 && r.delta >= 0
    return true
  })

  return (
    <div className="page-content">
      {!isMobile && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Historial de Combustible</h1>
          <FilterBar filter={filter} setFilter={setFilter} />
        </div>
      )}

      {isMobile && <FilterBar filter={filter} setFilter={setFilter} fullWidth />}

      {/* Resumen */}
      <div className="grid-3">
        <SummaryCard label="Total cargado" value={formatLiters(FUEL_HISTORY.reduce((s,r) => s+r.litersLoaded,0))} accent="var(--green)" />
        <SummaryCard label="Diferencia acumulada" value={formatLiters(Math.abs(FUEL_HISTORY.reduce((s,r) => s+r.delta,0)))} sub="vs facturas" accent="var(--amber)" />
        <SummaryCard label="Pérdida estimada" value={mxnFormat(Math.abs(FUEL_HISTORY.reduce((s,r) => s+r.delta,0)) * 19)} sub="a $19/L" accent="var(--red)" />
      </div>

      {/* Tabla — en móvil se muestran cards en lugar de tabla */}
      {isMobile ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {rows.map(r => {
            const truck = TRUCKS.find(t => t.id === r.truckId)
            const driver = DRIVERS.find(d => d.id === r.driverId)
            const isDrain = r.litersLoaded === 0 && r.delta < 0
            const isShort = r.delta < 0 && !isDrain
            return (
              <div key={r.id} className="card" style={{
                borderLeft: `3px solid ${isDrain ? 'var(--red)' : isShort ? 'var(--amber)' : 'var(--green)'}`,
              }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13 }}>{truck?.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text2)' }}>{truck?.plate}</div>
                  </div>
                  <span className={`chip ${isDrain ? 'chip-red' : isShort ? 'chip-amber' : 'chip-green'}`}>
                    {isDrain ? 'Extracción' : isShort ? 'Diferencia' : 'OK'}
                  </span>
                </div>
                {/* Info */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {[
                    ['Fecha', formatTs(r.date)],
                    ['Chofer', driver?.name || '—'],
                    ['Cargado', r.litersLoaded > 0 ? formatLiters(r.litersLoaded) : '—'],
                    ['Factura', r.invoiceLiters > 0 ? formatLiters(r.invoiceLiters) : '—'],
                    ['Delta', r.delta === 0 ? '✓ 0L' : `${r.delta}L`],
                    ['Est. km', r.kmEstimated > 0 ? `~${r.kmEstimated} km` : '—'],
                  ].map(([l, v]) => (
                    <div key={l} style={{ fontSize: 12 }}>
                      <div style={{ color: 'var(--text3)', fontSize: 10 }}>{l}</div>
                      <div style={{ fontWeight: 600 }}>{v}</div>
                    </div>
                  ))}
                </div>
                <div style={{ marginTop: 8, fontSize: 11, color: r.verified ? 'var(--green)' : 'var(--red)' }}>
                  {r.verified ? '✓ Gasolinera verificada' : '✗ Ubicación no verificada'} — {r.place}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="card table-scroll" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
            <thead>
              <tr style={{ background: 'var(--bg3)', borderBottom: '1px solid var(--border)' }}>
                {['Fecha','Unidad','Chofer','Lugar','Cargado','Factura','Delta','Est. km','Estado'].map(h => (
                  <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, color: 'var(--text3)', fontWeight: 600, letterSpacing: '.4px', textTransform: 'uppercase', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const truck = TRUCKS.find(t => t.id === r.truckId)
                const driver = DRIVERS.find(d => d.id === r.driverId)
                const isDrain = r.litersLoaded === 0 && r.delta < 0
                const isShort = r.delta < 0 && !isDrain
                return (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border)', background: i%2===0 ? 'transparent' : 'rgba(255,255,255,.01)' }}>
                    <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--text2)', whiteSpace: 'nowrap' }}>{formatTs(r.date)}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{truck?.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--text3)' }}>{truck?.plate}</div>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text2)' }}>{driver?.name || '—'}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <div style={{ fontSize: 12 }}>{r.place}</div>
                      <div style={{ fontSize: 11, color: r.verified ? 'var(--green)' : 'var(--red)' }}>
                        {r.verified ? '✓ Verificada' : '✗ No verificada'}
                      </div>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontWeight: 600 }}>{r.litersLoaded > 0 ? formatLiters(r.litersLoaded) : '—'}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, color: 'var(--text2)' }}>
                      {r.invoiceLiters > 0 ? <div><div>{formatLiters(r.invoiceLiters)}</div><div style={{fontSize:11}}>{mxnFormat(r.invoiceAmount)}</div></div> : '—'}
                    </td>
                    <td style={{ padding: '10px 14px' }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: r.delta===0?'var(--green)':r.delta<0?'var(--red)':'var(--text2)' }}>
                        {r.delta === 0 ? '✓ 0L' : `${r.delta}L`}
                      </span>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 13 }}>{r.kmEstimated > 0 ? `~${r.kmEstimated} km` : '—'}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span className={`chip ${isDrain?'chip-red':isShort?'chip-amber':'chip-green'}`}>
                        {isDrain ? 'Extracción' : isShort ? 'Diferencia' : 'OK'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function FilterBar({ filter, setFilter, fullWidth }) {
  return (
    <div style={{ display: 'flex', gap: 6, ...(fullWidth ? { width: '100%' } : {}) }}>
      {[['all','Todos'], ['alerts','Alertas'], ['refuels','Cargas OK']].map(([v, l]) => (
        <button key={v} onClick={() => setFilter(v)} style={{
          flex: fullWidth ? 1 : 'none',
          padding: '7px 12px', borderRadius: 7, border: '1px solid var(--border)',
          background: filter === v ? 'rgba(242,169,59,.15)' : 'var(--bg3)',
          color: filter === v ? 'var(--amber)' : 'var(--text2)',
          fontSize: 12, fontWeight: filter === v ? 600 : 400,
        }}>{l}</button>
      ))}
    </div>
  )
}

function SummaryCard({ label, value, sub, accent }) {
  return (
    <div className="card">
      <div style={{ fontSize: 11, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '.4px' }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: accent, marginTop: 4 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: 'var(--text2)', marginTop: 2 }}>{sub}</div>}
    </div>
  )
}
