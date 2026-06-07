import React, { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar.jsx'
import BottomNav from './components/BottomNav.jsx'
import MobileHeader from './components/MobileHeader.jsx'
import Dashboard from './components/Dashboard.jsx'
import TrucksPage from './components/TrucksPage.jsx'
import RoutesPage from './components/RoutesPage.jsx'
import HistoryPage from './components/HistoryPage.jsx'
import AlertsPage from './components/AlertsPage.jsx'
import SettingsPage from './components/SettingsPage.jsx'
import { useIsMobile } from './hooks/useMediaQuery.js'

// Load Leaflet from CDN
function useLeaflet() {
  const [ready, setReady] = useState(!!window.L)
  useEffect(() => {
    if (window.L) { setReady(true); return }
    const s = document.createElement('script')
    s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
    s.onload = () => setReady(true)
    document.head.appendChild(s)
  }, [])
  return ready
}

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [selectedTruck, setSelectedTruck] = useState(null)
  const leafletReady = useLeaflet()
  const isMobile = useIsMobile()

  const pages = {
    dashboard: <Dashboard setPage={setPage} setSelectedTruck={setSelectedTruck} isMobile={isMobile} />,
    trucks:    <TrucksPage setPage={setPage} setSelectedTruck={setSelectedTruck} isMobile={isMobile} />,
    routes:    leafletReady
      ? <RoutesPage selectedTruck={selectedTruck} isMobile={isMobile} />
      : <Loading />,
    history:   <HistoryPage isMobile={isMobile} />,
    alerts:    <AlertsPage isMobile={isMobile} />,
    settings:  <SettingsPage isMobile={isMobile} />,
  }

  if (isMobile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--bg)' }}>
        <MobileHeader page={page} />
        <main style={{ flex: 1, overflow: 'auto' }}>
          <div className="fade-in" key={page}>
            {pages[page]}
          </div>
        </main>
        <BottomNav page={page} setPage={setPage} />
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar page={page} setPage={setPage} />
      <main style={{ flex: 1, overflow: 'auto', background: 'var(--bg)' }}>
        <div className="fade-in" key={page}>
          {pages[page]}
        </div>
      </main>
    </div>
  )
}

function Loading() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text3)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 32, marginBottom: 10 }}>🗺</div>
        <div>Cargando mapa...</div>
      </div>
    </div>
  )
}
