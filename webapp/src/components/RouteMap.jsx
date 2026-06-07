import React, { useEffect, useRef } from 'react'

// Vanilla Leaflet map — avoids react-leaflet SSR issues
export default function RouteMap({ route, height = 340 }) {
  const mapRef = useRef(null)
  const instanceRef = useRef(null)

  useEffect(() => {
    if (!route || !window.L) return
    if (instanceRef.current) {
      instanceRef.current.remove()
      instanceRef.current = null
    }

    const L = window.L
    const map = L.map(mapRef.current, { zoomControl: true, attributionControl: false })
    instanceRef.current = map

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(map)

    const pts = route.waypoints

    // Draw route line
    const latlngs = pts.map(p => [p.lat, p.lng])
    L.polyline(latlngs, { color: '#43D08A', weight: 3, opacity: 0.8, dashArray: null }).addTo(map)

    // Waypoints
    pts.forEach((wp, i) => {
      const isFirst = i === 0
      const isLast = i === pts.length - 1
      const hasFuel = !!wp.fuelEvent

      let markerHtml, size

      if (isFirst || isLast) {
        size = [20, 20]
        markerHtml = `<div style="
          width:20px;height:20px;border-radius:50%;
          background:${isFirst ? '#4B9EE8' : '#43D08A'};
          border:2px solid #fff;
          display:flex;align-items:center;justify-content:center;
          font-size:10px;color:#000;font-weight:700;
        ">${isFirst ? 'A' : 'B'}</div>`
      } else if (hasFuel) {
        const isDrain = wp.fuelEvent.type === 'drain'
        size = [28, 28]
        markerHtml = `<div style="
          width:28px;height:28px;border-radius:50%;
          background:${isDrain ? '#E84B4B' : '#F2A93B'};
          border:3px solid ${isDrain ? '#FF8A8A' : '#FFD080'};
          display:flex;align-items:center;justify-content:center;
          font-size:14px;
          box-shadow:0 0 12px ${isDrain ? 'rgba(232,75,75,.6)' : 'rgba(242,169,59,.6)'};
        ">${isDrain ? '⚠' : '⛽'}</div>`
      } else {
        size = [10, 10]
        markerHtml = `<div style="
          width:10px;height:10px;border-radius:50%;
          background:#43D08A;opacity:0.6;
        "></div>`
      }

      const icon = L.divIcon({ html: markerHtml, iconSize: size, iconAnchor: [size[0]/2, size[1]/2], className: '' })
      const marker = L.marker([wp.lat, wp.lng], { icon }).addTo(map)

      if (hasFuel) {
        const fe = wp.fuelEvent
        const isDrain = fe.type === 'drain'
        marker.bindPopup(`
          <div style="min-width:180px;">
            <div style="font-weight:700;margin-bottom:6px;color:${isDrain ? '#E84B4B' : '#F2A93B'}">
              ${isDrain ? '⚠ Extracción detectada' : '⛽ Carga de combustible'}
            </div>
            <div style="font-size:12px;color:#7A8FA6;margin-bottom:4px">${fe.place}</div>
            <div style="font-size:13px;"><b>${fe.liters} L</b> ${isDrain ? 'extraídos' : 'cargados'}</div>
            <div style="margin-top:6px;font-size:11px;color:${fe.verified ? '#43D08A' : '#E84B4B'}">
              ${fe.verified ? '✓ Gasolinera verificada' : '✗ Ubicación no verificada'}
            </div>
          </div>
        `)
      } else if (!isFirst && !isLast) {
        marker.bindTooltip(`${wp.fuel}L · ${wp.speed} km/h`, { direction: 'top', className: '' })
      }
    })

    map.fitBounds(latlngs, { padding: [30, 30] })

    return () => {
      if (instanceRef.current) {
        instanceRef.current.remove()
        instanceRef.current = null
      }
    }
  }, [route])

  return (
    <div style={{ position: 'relative' }}>
      <div ref={mapRef} style={{ height, borderRadius: 10, overflow: 'hidden' }} />
      {/* Legend */}
      <div style={{
        position: 'absolute', bottom: 12, right: 12, zIndex: 1000,
        background: 'rgba(14,20,28,.92)', border: '1px solid var(--border)',
        borderRadius: 8, padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 5,
      }}>
        {[
          { color: '#43D08A', label: 'Ruta normal' },
          { color: '#F2A93B', label: 'Carga combustible' },
          { color: '#E84B4B', label: 'Extracción/alerta' },
        ].map(l => (
          <div key={l.label} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11 }}>
            <span style={{ width: 10, height: 10, borderRadius: '50%', background: l.color, display: 'inline-block' }} />
            <span style={{ color: 'var(--text2)' }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
