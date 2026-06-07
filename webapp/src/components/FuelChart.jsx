import React from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts'
import { formatTs } from '../utils/fuel.js'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  return (
    <div style={{
      background: 'var(--bg2)', border: '1px solid var(--border)',
      borderRadius: 8, padding: '10px 14px', fontSize: 12,
    }}>
      <div style={{ color: 'var(--text2)', marginBottom: 4 }}>{formatTs(label)}</div>
      <div style={{ color: '#43D08A', fontWeight: 600 }}>{d?.fuel} L</div>
      {d?.fuelEvent && (
        <div style={{
          marginTop: 6, padding: '4px 8px', borderRadius: 5,
          background: d.fuelEvent.type === 'drain' ? 'rgba(232,75,75,.15)' : 'rgba(242,169,59,.15)',
          color: d.fuelEvent.type === 'drain' ? 'var(--red)' : 'var(--amber)',
          fontSize: 11,
        }}>
          {d.fuelEvent.type === 'drain' ? '⚠ Extracción' : '⛽ Carga'}: {d.fuelEvent.liters}L
        </div>
      )}
    </div>
  )
}

export default function FuelChart({ waypoints, capacity }) {
  const data = waypoints.map(wp => ({ ...wp, pct: Math.round((wp.fuel / capacity) * 100) }))

  // Reference lines for fuel events
  const events = waypoints.filter(w => w.fuelEvent)

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#43D08A" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#43D08A" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#1E2A38" vertical={false} />
        <XAxis
          dataKey="ts"
          tickFormatter={v => {
            const d = new Date(v)
            return `${d.getHours()}:${String(d.getMinutes()).padStart(2,'0')}`
          }}
          stroke="#2A3848" tick={{ fill: '#4A5F74', fontSize: 11 }}
        />
        <YAxis
          domain={[0, capacity]}
          stroke="#2A3848" tick={{ fill: '#4A5F74', fontSize: 11 }}
          tickFormatter={v => `${v}L`}
        />
        <Tooltip content={<CustomTooltip />} />
        {events.map(e => (
          <ReferenceLine
            key={e.ts} x={e.ts}
            stroke={e.fuelEvent.type === 'drain' ? '#E84B4B' : '#F2A93B'}
            strokeDasharray="4 4" strokeWidth={2}
            label={{ value: e.fuelEvent.type === 'drain' ? '⚠' : '⛽', position: 'top', fill: e.fuelEvent.type === 'drain' ? '#E84B4B' : '#F2A93B', fontSize: 14 }}
          />
        ))}
        <Area
          type="monotone" dataKey="fuel"
          stroke="#43D08A" strokeWidth={2}
          fill="url(#fuelGrad)"
          dot={false} activeDot={{ r: 4, fill: '#43D08A', stroke: '#0B0D11', strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
