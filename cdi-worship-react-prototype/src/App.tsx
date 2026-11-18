import { useState, useMemo, useEffect } from 'react'

import Header from './components/Header'
import Rail from './components/Rail'
import LivePreview from './components/LivePreview'
import StatusBar from './components/StatusBar'
import CommandPalette from './components/CommandPalette'
import SetlistScreen from './components/screens/SetlistScreen'
import SongsScreen from './components/screens/SongsScreen'
import ScriptureScreen from './components/screens/ScriptureScreen'
import SlideEditor from './components/screens/SlideEditor'
import MediaScreen from './components/screens/MediaScreen'
import SettingsScreen from './components/screens/SettingsScreen'

import { CDI_DATA, slidesForItem } from './data'
import type { Screen, Mode } from './types'

export default function App() {
  const [screen, setScreen] = useState<Screen>('setlist')
  const [mode, setMode] = useState<Mode>('build')

  const [selectedItemId, setSelectedItemId] = useState(CDI_DATA.setlist[0]?.id ?? '')
  const [liveItemId, setLiveItemId] = useState(CDI_DATA.setlist[0]?.id ?? '')
  const [liveSlideId, setLiveSlideId] = useState('')

  const [blank, setBlank] = useState(false)
  const [logoHold, setLogoHold] = useState(false)
  const [showCmdK, setShowCmdK] = useState(false)

  const liveItem = CDI_DATA.setlist.find(s => s.id === liveItemId) ?? null
  const liveSlides = useMemo(
    () => liveItem ? slidesForItem(liveItem, CDI_DATA) : [],
    [liveItem]
  )
  const liveSlide = liveSlides.find(s => s.id === liveSlideId) ?? liveSlides[0] ?? null

  const liveLabel = liveItem
    ? `${liveItem.title}${liveSlide?.label ? ' · ' + liveSlide.label : ''}`
    : ''

  const isLive = !blank && !logoHold && !!liveSlide

  function onSendToLive(itemId: string, slideId: string) {
    setLiveItemId(itemId)
    setLiveSlideId(slideId)
    setBlank(false)
    setLogoHold(false)
  }

  function onPrev() {
    if (!liveSlide) return
    const idx = liveSlides.findIndex(s => s.id === liveSlide.id)
    if (idx > 0) setLiveSlideId(liveSlides[idx - 1].id)
  }

  function onNext() {
    if (!liveSlide) return
    const idx = liveSlides.findIndex(s => s.id === liveSlide.id)
    if (idx < liveSlides.length - 1) setLiveSlideId(liveSlides[idx + 1].id)
  }

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.metaKey && e.key === 'k') {
        e.preventDefault()
        setShowCmdK(prev => !prev)
      }
      if (e.key === 'Escape') setShowCmdK(false)
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  function renderWorkspace() {
    switch (screen) {
      case 'setlist':
        return (
          <SetlistScreen
            data={CDI_DATA}
            service={CDI_DATA.setlist}
            selectedItemId={selectedItemId}
            setSelectedItemId={setSelectedItemId}
            liveItemId={liveItemId}
            liveSlideId={liveSlide?.id ?? ''}
            onSendToLive={onSendToLive}
          />
        )
      case 'songs':
        return <SongsScreen data={CDI_DATA} />
      case 'scripture':
        return <ScriptureScreen data={CDI_DATA} />
      case 'sermon':
        return <SlideEditor kind="sermon" />
      case 'announce':
        return <SlideEditor kind="announce" />
      case 'media':
        return <MediaScreen />
      case 'settings':
        return <SettingsScreen />
      default:
        return null
    }
  }

  return (
    <div className="cdi-app" style={{ position: 'relative' }}>
      <Header
        serviceName={CDI_DATA.setlistName}
        mode={mode}
        onModeChange={setMode}
        onSettings={() => setScreen('settings')}
      />

      <div className={`cdi-body${mode === 'live' ? ' live' : ''}`}>
        <Rail active={screen} onChange={setScreen} />

        <main className="work">
          {renderWorkspace()}
        </main>

        <LivePreview
          liveSlide={liveSlide}
          liveLabel={liveLabel}
          isLive={isLive}
          blank={blank}
          logoHold={logoHold}
          onPrev={onPrev}
          onNext={onNext}
          onBlank={() => { setBlank(true); setLogoHold(false) }}
          onLogo={() => { setLogoHold(true); setBlank(false) }}
          onClear={() => { setBlank(false); setLogoHold(false) }}
        />
      </div>

      <StatusBar
        ccli={CDI_DATA.ccli}
        version={CDI_DATA.version}
        liveLabel={blank ? 'BLACK' : logoHold ? 'LOGO HOLD' : liveLabel}
      />

      {showCmdK && (
        <CommandPalette
          onClose={() => setShowCmdK(false)}
          onNavigate={(s) => { setScreen(s); setShowCmdK(false) }}
        />
      )}
    </div>
  )
}
