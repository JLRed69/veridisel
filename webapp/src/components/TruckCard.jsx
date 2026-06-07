import React from 'react'
import FuelTank from './FuelTank.jsx'
import { fuelPercent, estimatedRange, statusLabel, statusChip, formatLiters } from '../utils/fuel.js'
import { DRIVERS, ALERTS } from '../data/mockData.js'

export default function TruckCard({ truck, onClick, selected, compact }) {
  const pct = fuelPercent(truck)
  const range = estimatedRange(truck)
  const driver = DRIVERS.find(d => d.id === truck.currentDriverId)
  const alerts = ALERTS.filter(a => a.truckId === truck.id && !a.read)
  const tankSize = compact ? 70 : 90

  return (
    <div
      onClick={() => onClick(truck)}
      style={{
        background: selected ? 'rgba(242,169,59,.06)' : 'var(--bg2)',
        border: `1px solid ${selected ? 'rgba(242,169,59,.4)' : 'var(--border)'}`,
        borderRadius: 'var(--radius)', padding: compact ? 12 : 16,
        cursor: 'pointer', transition: 'all .15s', position: 'relative',
      }}
    >
      {alerts.length > 0 && (
        <div style={{
          position:'absolute', top:-6, right:-6,
          background:'var(--red)', color:'#fff', borderRadius:'50%',
          width:20, height:20, display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:11, fontWeight:700, border:'2px solid var(--bg)',
        }}>{alerts.length}</div>
      )}

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
        <div style={{ minWidth:0 }}>
          <div style={{ fontWeight:700, fontSize:compact?13:14, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{truck.name}</div>
          <div style={{ fontSize:11, color:'var(--text2)', marginTop:2 }}>{truck.plate} · {truck.deviceId}</div>
        </div>
        <span className={`chip ${statusChip(truck.status)}`} style={{ fontSize:10, marginLeft:8, flexShrink:0 }}>
          {statusLabel(truck.status)}
        </span>
      </div>

      <div style={{ display:'flex', gap:12, alignItems:'center' }}>
        <FuelTank percent={pct} size={tankSize} />
        <div style={{ flex:1, display:'flex', flexDirection:'column', gap:compact?6:10 }}>
          <Stat label="Combustible" value={formatLiters(truck.currentFuel)} sub={`de ${truck.fuelCapacity}L`} />
          <Stat label="Autonomía" value={`~${range} km`} />
          <Stat label="Chofer" value={driver?.name || '—'} />
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, sub }) {
  return (
    <div>
      <div style={{ fontSize:10, color:'var(--text3)', textTransform:'uppercase', letterSpacing:'.4px' }}>{label}</div>
      <div style={{ fontSize:12, fontWeight:600, marginTop:1 }}>
        {value}
        {sub && <span style={{ fontWeight:400, color:'var(--text2)', fontSize:10, marginLeft:3 }}>{sub}</span>}
      </div>
    </div>
  )
}
