import React from 'react'

const PAGE_TITLES = {
  dashboard: 'Panel de Control',
  trucks:    'Unidades',
  routes:    'Rutas en tiempo real',
  history:   'Historial',
  alerts:    'Alertas',
  settings:  'Configuración',
}

export default function MobileHeader({ page }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(14,20,28,0.97)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center',
      padding: '0 16px',
      height: 52,
      paddingTop: 'env(safe-area-inset-top)',
    }}>
      {/* Logo mark */}
      <div style={{
        width: 28, height: 28, borderRadius: 6, flexShrink: 0,
        background: 'linear-gradient(135deg, #F2A93B 0%, #D4872A 100%)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14, fontWeight: 800, color: '#0B0D11', marginRight: 10,
      }}>V</div>

      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.2 }}>
          {PAGE_TITLES[page] || 'VeriDisel'}
        </div>
        <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 1 }}>VeriDisel · Admin</div>
      </div>

      {/* Status dot */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%',
          background: 'var(--green)',
          boxShadow: '0 0 6px var(--green)',
          animation: 'pulse 2s infinite',
        }} />
        <span style={{ fontSize: 10, color: 'var(--green)', fontWeight: 600 }}>LIVE</span>
      </div>
    </header>
  )
}
