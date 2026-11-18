import { BrandFlame, IcSettings } from '../icons'
import type { Mode } from '../types'

interface Props {
  serviceName: string
  mode: Mode
  onModeChange: (m: Mode) => void
  onSettings: () => void
}

export default function Header({ serviceName, mode, onModeChange, onSettings }: Props) {
  return (
    <header className="cdi-header">
      <div className="brand">
        <BrandFlame size={22} />
        <div>
          CHAMPION DYNAMICS
          <span className="sub">CDI WORSHIP</span>
        </div>
      </div>

      <div className="title">
        {serviceName}
        <span className="meta">7 items · 38 slides · auto-saved 2m ago</span>
      </div>

      <div className="right">
        <div className="tb-mode">
          <button
            className={mode === 'build' ? 'active' : ''}
            onClick={() => onModeChange('build')}
          >
            Build
          </button>
          <button
            className={`live${mode === 'live' ? ' active' : ''}`}
            onClick={() => onModeChange('live')}
          >
            Live
          </button>
        </div>
        <button className="btn btn-icon" title="Settings" onClick={onSettings}>
          <IcSettings size={15} />
        </button>
      </div>
    </header>
  )
}
