import AudienceOutput from './AudienceOutput'
import { slideToAud } from '../data'
import type { Slide } from '../types'

interface Props {
  liveSlide: Slide | null
  liveLabel: string
  isLive: boolean
  blank: boolean
  logoHold: boolean
  onPrev: () => void
  onNext: () => void
  onBlank: () => void
  onLogo: () => void
  onClear: () => void
}

export default function LivePreview({ liveSlide, liveLabel, isLive, blank, logoHold, onPrev, onNext, onBlank, onLogo, onClear }: Props) {
  const ap = blank
    ? { state: 'blank' as const, payload: {} }
    : logoHold
      ? { state: 'logo' as const, payload: {} }
      : slideToAud(liveSlide)

  const now = new Date()
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })

  return (
    <aside className="live-col">
      <div className="live-head">
        <span className="timestamp">{time} · CT</span>
        <span className={`indicator${isLive ? ' on' : ''}`}>
          <span className="dot" />
          {isLive ? 'ON AIR' : 'STANDBY'}
        </span>
      </div>

      <div className="live-body">
        <div className="live-screen">
          <AudienceOutput state={ap.state} payload={ap.payload} bg="none" />
        </div>

        <div className="live-now">
          <span className="label">Now Live</span>
          <span className="value">{liveLabel || 'Nothing on screen'}</span>
        </div>

        <div className="live-actions">
          <button className="btn" onClick={onPrev}>← Previous <span className="kbd">←</span></button>
          <button className="btn" onClick={onNext}>Next → <span className="kbd">Space</span></button>
        </div>

        <div className="live-controls-row">
          <button className="btn" onClick={onBlank}>Black <span className="kbd">B</span></button>
          <button className="btn" onClick={onLogo}>Logo <span className="kbd">L</span></button>
          <button className="btn" onClick={onClear}>Clear <span className="kbd">Esc</span></button>
        </div>
      </div>
    </aside>
  )
}
