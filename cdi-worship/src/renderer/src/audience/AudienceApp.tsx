import { useEffect, useState } from 'react'
import { ToDisplay } from '../../../shared/ipc'
import type { DisplayState } from '../../../shared/ipc'

/**
 * Audience Window — Phase 0 minimal renderer.
 * Listens to DISPLAY_UPDATE broadcasts and renders the current state.
 * The full layered renderer (background → content → overlay) lands in Phase 1.
 */

const DEFAULT_STATE: DisplayState = {
  status: 'blank',
  content: null,
  background: null,
  transition: { type: 'fade', durationMs: 250 },
  ccli: null
}

export default function AudienceApp(): React.JSX.Element {
  const [state, setState] = useState<DisplayState>(DEFAULT_STATE)

  useEffect(() => {
    document.body.classList.add('audience-window')

    const unsubscribe = window.cdi.on(ToDisplay.DISPLAY_UPDATE, (data) => {
      setState(data as DisplayState)
    })

    return () => {
      unsubscribe()
      document.body.classList.remove('audience-window')
    }
  }, [])

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-bg-dark text-text-on-dark overflow-hidden">
      {state.status === 'blank' && <BlankState />}
      {state.status === 'logo' && <LogoState />}
      {state.status === 'live-lyrics' && state.content?.type === 'lyrics' && (
        <LyricsView content={state.content} />
      )}
      {state.status === 'live-scripture' && state.content?.type === 'scripture' && (
        <ScriptureView content={state.content} />
      )}
    </div>
  )
}

function BlankState(): React.JSX.Element {
  return <div aria-hidden />
}

function LogoState(): React.JSX.Element {
  return (
    <div className="flex flex-col items-center gap-6">
      {/* Inline flame SVG — real CDI logo asset arrives in Phase 1 */}
      <svg width="160" height="200" viewBox="0 0 160 200" fill="none">
        <path
          d="M80 10 C 60 50, 30 70, 50 110 C 30 140, 60 180, 80 190 C 100 180, 130 140, 110 110 C 130 70, 100 50, 80 10 Z"
          fill="url(#flame-gradient)"
        />
        <defs>
          <linearGradient id="flame-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-flame)" />
            <stop offset="100%" stopColor="var(--color-flame-core)" />
          </linearGradient>
        </defs>
      </svg>
      <div className="font-brand font-bold text-5xl tracking-wider">CHAMPION DYNAMICS</div>
    </div>
  )
}

function LyricsView({
  content
}: {
  content: Extract<NonNullable<DisplayState['content']>, { type: 'lyrics' }>
}): React.JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center text-center px-[8%] gap-4">
      {content.lines.map((line, i) => (
        <div
          key={i}
          className="font-brand font-bold leading-tight"
          style={{
            fontSize: 'clamp(2.5rem, 5vw, 6rem)',
            textShadow: '0 2px 8px rgba(0,0,0,0.6)'
          }}
        >
          {line}
        </div>
      ))}
    </div>
  )
}

function ScriptureView({
  content
}: {
  content: Extract<NonNullable<DisplayState['content']>, { type: 'scripture' }>
}): React.JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center text-center px-[10%] gap-8">
      {content.verses.map((v, i) => (
        <div
          key={i}
          className="font-scripture italic"
          style={{
            fontSize: 'clamp(2rem, 3.5vw, 4.5rem)',
            lineHeight: 1.5
          }}
        >
          {v.text}
        </div>
      ))}
      <div
        className="font-scripture italic text-text-muted-dark uppercase tracking-widest"
        style={{ fontSize: 'clamp(1rem, 1.8vw, 2rem)' }}
      >
        {content.reference} — {content.translation}
      </div>
    </div>
  )
}
