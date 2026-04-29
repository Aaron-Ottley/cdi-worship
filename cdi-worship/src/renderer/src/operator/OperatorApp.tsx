import { useEffect, useState } from 'react'
import { Flame } from 'lucide-react'
import { db } from '../lib/db'
import { ToMain, ToDisplay, QueryMain } from '../../../shared/ipc'
import type { DisplayState } from '../../../shared/ipc'

/**
 * Phase 0 stub — proves the dual-window pipeline works end-to-end:
 *   1. Database opens
 *   2. Operator can send IPC commands
 *   3. Audience window receives and renders the broadcast
 *
 * Full operator UI is built in Phases 2–7.
 */
export default function OperatorApp(): React.JSX.Element {
  const [songCount, setSongCount] = useState<number | null>(null)
  const [pingResponse, setPingResponse] = useState<string>('—')
  const [lastSent, setLastSent] = useState<string>('—')

  useEffect(() => {
    db.songs.count().then(setSongCount).catch((e) => {
      console.error('DB open failed:', e)
      setSongCount(-1)
    })

    window.cdi.invoke<string>(QueryMain.PING).then(setPingResponse)
  }, [])

  function sendLyrics(): void {
    const payload: DisplayState = {
      status: 'live-lyrics',
      content: {
        type: 'lyrics',
        songTitle: 'How Great Is Our God',
        sectionLabel: 'Verse 1',
        lines: [
          'The splendor of the King',
          'Clothed in majesty',
          'Let all the earth rejoice',
          'All the earth rejoice'
        ]
      },
      background: { kind: 'solid', color: 'var(--color-bg-dark)' },
      transition: { type: 'fade', durationMs: 250 },
      ccli: null
    }
    window.cdi.send(ToMain.SLIDE_CHANGE, payload)
    setLastSent('Lyrics: How Great Is Our God — Verse 1')
  }

  function sendScripture(): void {
    const payload: DisplayState = {
      status: 'live-scripture',
      content: {
        type: 'scripture',
        reference: 'John 3:16',
        translation: 'NIV',
        verses: [
          {
            number: 16,
            text: 'For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life.'
          }
        ]
      },
      background: { kind: 'solid', color: 'var(--color-bg-dark)' },
      transition: { type: 'fade', durationMs: 250 },
      ccli: null
    }
    window.cdi.send(ToMain.SLIDE_CHANGE, payload)
    setLastSent('Scripture: John 3:16 NIV')
  }

  function sendBlank(): void {
    window.cdi.send(ToMain.SLIDE_BLANK)
    setLastSent('Blank screen')
  }

  function sendLogo(): void {
    window.cdi.send(ToMain.SLIDE_LOGO)
    setLastSent('Logo hold')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-navy text-text-on-dark px-6 py-4 flex items-center gap-3 shadow-navy">
        <Flame className="text-flame" size={28} strokeWidth={2.5} />
        <div>
          <div className="font-brand font-bold text-2xl tracking-wide leading-none">
            CDI WORSHIP
          </div>
          <div className="text-xs uppercase tracking-widest text-text-muted-dark mt-1">
            Operator · Phase 0 Foundation
          </div>
        </div>
      </header>

      {/* Status grid */}
      <section className="px-6 py-8 grid grid-cols-3 gap-4 border-b border-surface-light">
        <StatusCard
          label="Database"
          value={songCount === null ? 'opening…' : songCount === -1 ? 'failed' : 'ready'}
          ok={songCount !== null && songCount >= 0}
        />
        <StatusCard
          label="IPC Ping"
          value={pingResponse}
          ok={pingResponse === 'pong'}
        />
        <StatusCard label="Last Sent" value={lastSent} ok={lastSent !== '—'} />
      </section>

      {/* Test controls */}
      <main className="flex-1 px-6 py-8">
        <h2 className="font-heading font-semibold text-lg mb-4 text-text-primary">
          Display Smoke Test
        </h2>
        <p className="text-sm text-text-muted mb-6 max-w-2xl">
          Each button broadcasts a display state to the Audience Window via main process IPC.
          If you see the audience display change, the dual-window pipeline is wired correctly
          and Phase 0 is complete.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-2xl">
          <Button onClick={sendLyrics} variant="primary">
            Send Lyrics
          </Button>
          <Button onClick={sendScripture} variant="primary">
            Send Scripture
          </Button>
          <Button onClick={sendLogo} variant="ghost">
            Logo Hold
          </Button>
          <Button onClick={sendBlank} variant="danger">
            Blank
          </Button>
        </div>
      </main>

      <footer className="px-6 py-3 text-xs text-text-muted border-t border-surface-light bg-bg-soft">
        Champion Dynamics International Ministries · CDI Worship v0.1.0
      </footer>
    </div>
  )
}

function StatusCard({
  label,
  value,
  ok
}: {
  label: string
  value: string | number
  ok: boolean
}): React.JSX.Element {
  return (
    <div className="bg-bg-soft border border-surface-light rounded-md p-4">
      <div className="text-xs uppercase tracking-wide text-text-muted mb-1">{label}</div>
      <div className="flex items-center gap-2">
        <span
          className={`inline-block w-2 h-2 rounded-full ${ok ? 'bg-success' : 'bg-warning'}`}
          aria-hidden
        />
        <span className="font-mono text-sm text-text-primary">{value}</span>
      </div>
    </div>
  )
}

function Button({
  onClick,
  children,
  variant
}: {
  onClick: () => void
  children: React.ReactNode
  variant: 'primary' | 'ghost' | 'danger'
}): React.JSX.Element {
  const base =
    'font-heading font-semibold text-sm uppercase tracking-wide rounded-md px-4 py-3 transition-colors'
  const styles = {
    primary: 'bg-navy text-text-on-dark hover:bg-navy-dark',
    ghost: 'border border-navy text-navy hover:bg-bg-soft',
    danger: 'bg-flame-core text-text-on-dark hover:bg-flame'
  } as const
  return (
    <button onClick={onClick} className={`${base} ${styles[variant]}`}>
      {children}
    </button>
  )
}

// Light mode for operator window
if (typeof document !== 'undefined') {
  document.body.classList.remove('audience-window')
}

// Listen for ToDisplay broadcasts so operator can preview them in console (debug)
if (typeof window !== 'undefined' && window.cdi) {
  window.cdi.on(ToDisplay.DISPLAY_UPDATE, (data) => {
    console.debug('[operator] received DISPLAY_UPDATE echo:', data)
  })
}
