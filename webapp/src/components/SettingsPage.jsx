import React, { useState } from 'react'

export default function SettingsPage({ isMobile }) {
  const [settings, setSettings] = useState({
    adminName: 'Luis', adminEmail: 'luis@redtapp.com',
    dieselPrice: 19.0, alertDrainThreshold: 10, alertShortfillPct: 5,
    apiEndpoint: 'https://api.veridisel.io/v1/ingest',
    apiKey: 'vd_sk_••••••••••••••••', sendInterval: 30,
    offlineStorage: true, geofencingEnabled: true, geofenceRadius: 500,
    flowKFactor: 450, flowGpio: 34,
  })
  const set = (k, v) => setSettings(s => ({...s,[k]:v}))

  return (
    <div className="page-content" style={{ maxWidth: isMobile ? '100%' : 720 }}>
      {!isMobile && <h1 style={{ fontSize: 20, fontWeight: 700 }}>Configuración</h1>}

      <Section title="Cuenta administrador">
        <Field label="Nombre" value={settings.adminName} onChange={v=>set('adminName',v)} />
        <Field label="Email" value={settings.adminEmail} onChange={v=>set('adminEmail',v)} type="email" />
      </Section>

      <Section title="Parámetros de combustible">
        <Field label="Precio diesel (MXN/L)" value={settings.dieselPrice} onChange={v=>set('dieselPrice',Number(v))} type="number" step="0.1" />
        <Field label="Umbral extracción (L mínimos)" value={settings.alertDrainThreshold} onChange={v=>set('alertDrainThreshold',Number(v))} type="number" />
        <Field label="Diferencia factura alerta (%)" value={settings.alertShortfillPct} onChange={v=>set('alertShortfillPct',Number(v))} type="number" />
      </Section>

      <Section title="Sensor OF05ZAT">
        <div style={{ padding:'10px 12px', background:'rgba(242,169,59,.08)', borderRadius:7, border:'1px solid rgba(242,169,59,.2)', fontSize:12, color:'var(--text2)', lineHeight:1.6 }}>
          💡 Calibra el factor K pasando 1L exacto de líquido y contando los pulsos reportados en el Serial Monitor.
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
          <Field label="Factor K (pulsos/L)" value={settings.flowKFactor} onChange={v=>set('flowKFactor',Number(v))} type="number" />
          <Field label="GPIO del sensor" value={settings.flowGpio} onChange={v=>set('flowGpio',Number(v))} type="number" />
        </div>
      </Section>

      <Section title="Conectividad ESP32">
        <Field label="Endpoint API" value={settings.apiEndpoint} onChange={v=>set('apiEndpoint',v)} />
        <Field label="API Key" value={settings.apiKey} onChange={v=>set('apiKey',v)} type="password" />
        <Field label="Intervalo de envío (seg)" value={settings.sendInterval} onChange={v=>set('sendInterval',Number(v))} type="number" />
        <Toggle label="Almacenamiento offline (SPIFFS)" value={settings.offlineStorage} onChange={v=>set('offlineStorage',v)} />
      </Section>

      <Section title="Geocercas">
        <Toggle label="Alertar carga fuera de gasolinera" value={settings.geofencingEnabled} onChange={v=>set('geofencingEnabled',v)} />
        <Field label="Radio de tolerancia (metros)" value={settings.geofenceRadius} onChange={v=>set('geofenceRadius',Number(v))} type="number" />
      </Section>

      <button style={{
        width: isMobile ? '100%' : 'auto',
        background:'linear-gradient(135deg,#F2A93B,#D4872A)',
        border:'none', borderRadius:8, padding:'12px 24px',
        color:'#0B0D11', fontWeight:700, fontSize:14,
      }}>
        Guardar cambios
      </button>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div className="card">
      <div style={{ fontWeight:600, fontSize:13, marginBottom:14, color:'var(--amber)' }}>{title}</div>
      <div style={{ display:'flex', flexDirection:'column', gap:12 }}>{children}</div>
    </div>
  )
}

function Field({ label, value, onChange, type='text', step }) {
  return (
    <div>
      <div style={{ fontSize:12, color:'var(--text2)', marginBottom:5 }}>{label}</div>
      <input type={type} step={step} value={value}
        onChange={e=>onChange(e.target.value)} style={{ width:'100%' }} />
    </div>
  )
}

function Toggle({ label, value, onChange }) {
  return (
    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'2px 0' }}>
      <span style={{ fontSize:13 }}>{label}</span>
      <div onClick={()=>onChange(!value)} style={{
        width:44, height:26, borderRadius:13, cursor:'pointer', position:'relative',
        background:value?'var(--green)':'var(--border2)', transition:'background .2s', flexShrink:0,
      }}>
        <div style={{
          position:'absolute', top:3, left:value?21:3,
          width:20, height:20, borderRadius:'50%', background:'#fff', transition:'left .2s',
          boxShadow:'0 1px 4px rgba(0,0,0,.3)',
        }} />
      </div>
    </div>
  )
}
