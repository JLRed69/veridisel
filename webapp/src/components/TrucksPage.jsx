import React, { useState } from 'react'
import { TRUCKS, DRIVERS } from '../data/mockData.js'
import { fuelPercent, formatLiters, estimatedRange, statusLabel, statusChip } from '../utils/fuel.js'
import FuelTank from './FuelTank.jsx'

export default function TrucksPage({ setPage, setSelectedTruck, isMobile }) {
  const [showAdd, setShowAdd] = useState(false)
  const [trucks, setTrucks] = useState(TRUCKS)
  const [form, setForm] = useState({ deviceId:'', name:'', plate:'', fuelCapacity:600, consumption:3.8 })

  const add = () => {
    if (!form.deviceId || !form.name || !form.plate) return
    setTrucks(prev => [...prev, { ...form, id:`tk${Date.now()}`, currentFuel:0, status:'idle', currentDriverId:null }])
    setShowAdd(false)
    setForm({ deviceId:'', name:'', plate:'', fuelCapacity:600, consumption:3.8 })
  }

  return (
    <div className="page-content">
      {!isMobile && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Unidades registradas</h1>
          <AddBtn onClick={() => setShowAdd(s => !s)} />
        </div>
      )}

      {isMobile && <AddBtn onClick={() => setShowAdd(s => !s)} fullWidth />}

      {/* Formulario agregar */}
      {showAdd && (
        <div className="card fade-in" style={{ borderColor: 'rgba(242,169,59,.3)' }}>
          <div style={{ fontWeight: 600, marginBottom: 14, fontSize: 14 }}>Registrar nueva unidad</div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)', gap: 10, marginBottom: 14 }}>
            {[['ID dispositivo (ESP32)','deviceId','VD-005'],['Nombre / Modelo','name','Kenworth T680'],['Placas','plate','ABC-12-34']].map(([label,key,ph]) => (
              <div key={key}>
                <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4 }}>{label}</div>
                <input placeholder={ph} value={form[key]} onChange={e => setForm(f => ({...f,[key]:e.target.value}))} style={{ width:'100%' }} />
              </div>
            ))}
            <div>
              <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4 }}>Capacidad tanque (L)</div>
              <input type="number" value={form.fuelCapacity} onChange={e => setForm(f=>({...f,fuelCapacity:Number(e.target.value)}))} style={{ width:'100%' }} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 4 }}>Consumo (km/L)</div>
              <input type="number" step="0.1" value={form.consumption} onChange={e => setForm(f=>({...f,consumption:Number(e.target.value)}))} style={{ width:'100%' }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={add} style={{ background:'linear-gradient(135deg,#F2A93B,#D4872A)', border:'none', borderRadius:7, padding:'8px 16px', color:'#0B0D11', fontWeight:700, fontSize:13 }}>Registrar</button>
            <button onClick={() => setShowAdd(false)} style={{ background:'var(--bg3)', border:'1px solid var(--border)', borderRadius:7, padding:'8px 16px', color:'var(--text2)', fontSize:13 }}>Cancelar</button>
          </div>
        </div>
      )}

      {/* Grid de camiones */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill,minmax(340px,1fr))', gap: 14 }}>
        {trucks.map(truck => {
          const pct = fuelPercent(truck)
          const range = estimatedRange(truck)
          const driver = DRIVERS.find(d => d.id === truck.currentDriverId)
          return (
            <div key={truck.id} className="card">
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:12 }}>
                <div>
                  <div style={{ fontWeight:700, fontSize:15 }}>{truck.name}</div>
                  <div style={{ fontSize:12, color:'var(--text2)', marginTop:2 }}>
                    {truck.plate} · <span style={{ color:'var(--amber)', fontSize:11 }}>{truck.deviceId}</span>
                  </div>
                </div>
                <span className={`chip ${statusChip(truck.status)}`}>{statusLabel(truck.status)}</span>
              </div>

              <div style={{ display:'flex', gap:14, alignItems:'center', marginBottom:12 }}>
                <FuelTank percent={pct} size={isMobile ? 80 : 100} />
                <div style={{ flex:1 }}>
                  {[
                    ['Combustible', `${formatLiters(truck.currentFuel)} / ${truck.fuelCapacity}L`],
                    ['Autonomía', `~${range} km`],
                    ['Consumo', `${truck.consumption} km/L`],
                    ['Chofer', driver?.name || '—'],
                  ].map(([l,v]) => (
                    <div key={l} style={{ display:'flex', justifyContent:'space-between', padding:'4px 0', borderBottom:'1px solid var(--border)', fontSize:12 }}>
                      <span style={{ color:'var(--text2)' }}>{l}</span>
                      <span style={{ fontWeight:600 }}>{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <button onClick={() => { setSelectedTruck(truck); setPage('routes') }} style={{
                width:'100%', background:'var(--bg3)', border:'1px solid var(--border)',
                borderRadius:7, padding:'9px', color:'var(--amber)', fontSize:13, fontWeight:600,
              }}>
                Ver ruta →
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AddBtn({ onClick, fullWidth }) {
  return (
    <button onClick={onClick} style={{
      background:'linear-gradient(135deg,#F2A93B,#D4872A)',
      border:'none', borderRadius:8, padding:'9px 18px',
      color:'#0B0D11', fontWeight:700, fontSize:13,
      ...(fullWidth ? { width:'100%' } : {}),
    }}>
      + Agregar unidad
    </button>
  )
}
