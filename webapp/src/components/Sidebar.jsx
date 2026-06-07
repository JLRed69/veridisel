import React from 'react'
import { ALERTS } from '../data/mockData.js'

const NAV = [
  { id: 'dashboard', icon: '▦', label: 'Dashboard' },
  { id: 'trucks',    icon: '🚛', label: 'Unidades' },
  { id: 'routes',    icon: '📍', label: 'Rutas' },
  { id: 'history',   icon: '📋', label: 'Historial' },
  { id: 'alerts',    icon: '⚠', label: 'Alertas' },
  { id: 'settings',  icon: '⚙', label: 'Configuración' },
]

export default function Sidebar({ page, setPage }) {
  const unread = ALERTS.filter(a => !a.read).length

  return (
    <aside style={{
      width: 220, flexShrink: 0,
      background: 'var(--bg2)',
      borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column',
      padding: '0 0 16px',
    }}>
      {/* Logo */}
      <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8,
            background: 'linear-gradient(135deg, #F2A93B 0%, #D4872A 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 700, color: '#0B0D11',
          }}>V</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, color: 'var(--text)' }}>VeriDisel</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 1 }}>v1.0 · Admin</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        {NAV.map(n => (
          <button
            key={n.id}
            onClick={() => setPage(n.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px', borderRadius: 8, border: 'none',
              background: page === n.id ? 'rgba(242,169,59,.12)' : 'transparent',
              color: page === n.id ? 'var(--amber)' : 'var(--text2)',
              fontWeight: page === n.id ? 600 : 400,
              fontSize: 14, cursor: 'pointer', position: 'relative',
              transition: 'all .15s',
              textAlign: 'left',
            }}
          >
            <span style={{ fontSize: 16, lineHeight: 1 }}>{n.icon}</span>
            {n.label}
            {n.id === 'alerts' && unread > 0 && (
              <span style={{
                marginLeft: 'auto', background: 'var(--red)', color: '#fff',
                borderRadius: 10, padding: '1px 6px', fontSize: 11, fontWeight: 700,
              }}>{unread}</span>
            )}
          </button>
        ))}
      </nav>

      {/* User */}
      <div style={{ margin: '0 10px', padding: '12px', borderRadius: 8, background: 'var(--bg3)', border: '1px solid var(--border)' }}>
        <div style={{ fontSize: 12, color: 'var(--text2)' }}>Administrador</div>
        <div style={{ fontSize: 13, fontWeight: 600, marginTop: 2 }}>luis@redtapp.com</div>
        <div style={{
          marginTop: 8, display: 'flex', alignItems: 'center', gap: 5,
          fontSize: 11, color: 'var(--green)',
        }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block', animation: 'pulse 2s infinite' }} />
          Sistema activo
        </div>
      </div>
    </aside>
  )
}
