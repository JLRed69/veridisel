import React from 'react'

// Animated SVG fuel tank gauge
export default function FuelTank({ percent, size = 120, animate = true }) {
  const fill = Math.max(0, Math.min(100, percent))
  const color = fill > 30 ? (fill > 60 ? 'var(--green)' : 'var(--amber)') : 'var(--red)'
  const colorSolid = fill > 30 ? (fill > 60 ? '#43D08A' : '#F2A93B') : '#E84B4B'

  // Tank body dimensions
  const W = 80, H = 120, R = 12
  const fillH = (fill / 100) * (H - 20)
  const fillY = H - 10 - fillH

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <svg width={size * 0.7} height={size} viewBox={`0 0 80 140`} xmlns="http://www.w3.org/2000/svg">
        {/* Cap */}
        <rect x="28" y="2" width="24" height="10" rx="4" fill="#2A3848" />
        <rect x="34" y="0" width="12" height="6" rx="2" fill="#1E2A38" />

        {/* Tank body outline */}
        <rect x="4" y="12" width={W} height={H} rx={R}
          fill="#0E141C" stroke="#2A3848" strokeWidth="2" />

        {/* Fuel fill (animated) */}
        <clipPath id={`tank-clip-${fill}`}>
          <rect x="4" y="12" width={W} height={H} rx={R} />
        </clipPath>
        <rect
          x="5" y={12 + (H - fillH)} width={W - 2} height={fillH}
          fill={colorSolid} opacity="0.25"
          clipPath={`url(#tank-clip-${fill})`}
          style={animate ? { transition: 'all 1s ease' } : {}}
        />
        {/* Liquid surface shimmer */}
        {fillH > 4 && (
          <rect
            x="5" y={12 + (H - fillH)} width={W - 2} height="3"
            fill={colorSolid} opacity="0.5"
            clipPath={`url(#tank-clip-${fill})`}
          />
        )}

        {/* Scale lines */}
        {[25, 50, 75].map(p => (
          <line key={p}
            x1="8" y1={12 + H - (p / 100) * H}
            x2="18" y2={12 + H - (p / 100) * H}
            stroke="#2A3848" strokeWidth="1.5"
          />
        ))}
        <line x1="8" y1={12 + H - (100 / 100) * H + 2} x2="24" y2={12 + H - (100 / 100) * H + 2}
          stroke="#2A3848" strokeWidth="1" />

        {/* Gauge text inside */}
        <text x="42" y={12 + H / 2 + 5}
          textAnchor="middle" fontSize="20" fontWeight="700"
          fill={colorSolid}>
          {fill}
        </text>
        <text x="42" y={12 + H / 2 + 20}
          textAnchor="middle" fontSize="9" fill="#7A8FA6">%</text>

        {/* Bottom drain indicator */}
        <rect x="30" y={12 + H + 2} width="20" height="6" rx="3"
          fill="#1E2A38" stroke="#2A3848" strokeWidth="1" />
      </svg>

      <div style={{ fontSize: 12, color: 'var(--text2)', textAlign: 'center' }}>
        Combustible
        <div style={{ fontSize: 11, color, fontWeight: 600 }}>
          {fill > 30 ? (fill > 60 ? 'Nivel OK' : 'Nivel bajo') : 'Crítico'}
        </div>
      </div>
    </div>
  )
}
