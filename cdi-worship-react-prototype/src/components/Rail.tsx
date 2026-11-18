import { IcList, IcMusic, IcBook, IcPresentation, IcMegaphone, IcImage, IcSettings } from '../icons'
import type { Screen } from '../types'

const ITEMS: { id: Screen; label: string; Icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'setlist',   label: 'Setlist',   Icon: IcList },
  { id: 'songs',     label: 'Songs',     Icon: IcMusic },
  { id: 'scripture', label: 'Scripture', Icon: IcBook },
  { id: 'sermon',    label: 'Sermon',    Icon: IcPresentation },
  { id: 'announce',  label: 'Announce',  Icon: IcMegaphone },
  { id: 'media',     label: 'Media',     Icon: IcImage },
]

interface Props {
  active: Screen
  onChange: (s: Screen) => void
}

export default function Rail({ active, onChange }: Props) {
  return (
    <nav className="rail">
      {ITEMS.map(({ id, label, Icon }) => (
        <button
          key={id}
          className={`rail-btn${active === id ? ' active' : ''}`}
          onClick={() => onChange(id)}
        >
          <Icon size={20} />
          <span className="label">{label}</span>
        </button>
      ))}
      <div className="rail-spacer" />
      <button
        className={`rail-btn${active === 'settings' ? ' active' : ''}`}
        onClick={() => onChange('settings')}
      >
        <IcSettings size={20} />
        <span className="label">Settings</span>
      </button>
    </nav>
  )
}
