import React, { useState } from 'react'
import { ALERTS, TRUCKS } from '../data/mockData.js'
import { formatTs } from '../utils/fuel.js'

const TYPE_LABELS = {
  drain:     { label: 'Extracción', icon: '💧', color: 'var(--red)' },
  shortfill: { label: 'Diferencia factura', icon: '🧾', color: 'var(--amber)' },
  lowfuel:   { label: 'Combustible bajo', icon: '🔴', color: 'var(--blue)' },
}

export default function AlertsPage({ isMobile }) {
  const [alerts, setAlerts] = useState(ALERTS)
  const markRead = (id) => setAlerts(a => a.map(x => x.id === id ? { ...x, read: true } : x))
  const markAll = () => setAlerts(a => a.map(x => ({ ...x, read: true })))
  const unread = alerts.filter(a => !a.read)

  return (
    <div className="page-content">
      {!isMobile && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700 }}>Centro de Alertas</h1>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>
              {unread.length} sin leer · {alerts.length} total
            </div>
          </div>
          {unread.length > 0 && (
            <button onClick={markAll} style={{
              background: 'var(--bg3)', border: '1px solid var(--border)',
              borderRadius: 8, padding: '8px 16px', color: 'var(--text2)', fontSize: 13,
            }}>
              Marcar todas como leídas
            </button>
          )}
        </div>
      )}

      {isMobile && unread.length > 0 && (
        <button onClick={markAll} style={{
          width: '100%', background: 'var(--bg2)', border: '1px solid var(--border)',
          borderRadius: 8, padding: '10px', color: 'var(--text2)', fontSize: 13,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>{unread.length} sin leer</span>
          <span style={{ color: 'var(--amber)' }}>Marcar todas leídas</span>
        </button>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {alerts.map(a => {
          const truck = TRUCKS.find(t => t.id === a.truckId)
          const type = TYPE_LABELS[a.type] || { label: a.type, icon: '●', color: 'var(--text2)' }
          const sev = { high: 'var(--red)', medium: 'var(--amber)', low: 'var(--blue)' }[a.severity]

          return (
            <div key={a.id} className="card" style={{
              borderLeft: `4px solid ${sev}`,
              opacity: a.read ? 0.55 : 1,
              transition: 'opacity .2s',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 16 }}>{type.icon}</span>
                    <span style={{ fontWeight: 700, fontSize: 13 }}>{type.label}</span>
                    <span className={`chip chip-${a.severity === 'high' ? 'red' : a.severity === 'medium' ? 'amber' : 'blue'}`}>
                      {a.severity === 'high' ? 'Alta' : a.severity === 'medium' ? 'Media' : 'Baja'}
                    </span>
                    {!a.read && <span className="chip chip-red">Nuevo</span>}
                  </div>
                  <div style={{ fontSize: 13, marginBottom: 6, lineHeight: 1.4 }}>{a.message}</div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 11, color: 'var(--text2)', flexWrap: 'wrap' }}>
                    <span>🚛 {truck?.name}</span>
                    <span>🕐 {formatTs(a.ts)}</span>
                  </div>
                </div>
                {!a.read && (
                  <button onClick={() => markRead(a.id)} style={{
                    background: 'var(--bg3)', border: '1px solid var(--border)',
                    borderRadius: 7, padding: '6px 10px', color: 'var(--text2)',
                    fontSize: 11, alignSelf: 'flex-start', whiteSpace: 'nowrap', flexShrink: 0,
                  }}>
                    ✓ Leída
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
