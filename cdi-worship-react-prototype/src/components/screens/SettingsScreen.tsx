import { useState } from 'react'
import { CDI_DATA } from '../../data'

type Tab = 'display' | 'ccli' | 'bibles' | 'appearance' | 'shortcuts' | 'about'

const TABS: { id: Tab; label: string }[] = [
  { id: 'display', label: 'Display' },
  { id: 'ccli', label: 'CCLI' },
  { id: 'bibles', label: 'Bibles' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'shortcuts', label: 'Shortcuts' },
  { id: 'about', label: 'About' },
]

const SHORTCUTS = [
  { keys: '⌘K', desc: 'Command palette' },
  { keys: '⌘↑ / ⌘↓', desc: 'Previous / Next slide' },
  { keys: '⌘B', desc: 'Black screen' },
  { keys: '⌘L', desc: 'Logo hold' },
  { keys: '⌘1–7', desc: 'Switch screen' },
  { keys: 'Space', desc: 'Advance slide (live mode)' },
  { keys: 'Esc', desc: 'Close overlay / cancel' },
]

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--border)' }}>
      <span style={{ fontSize: 13, color: 'var(--text)' }}>{label}</span>
      <div>{children}</div>
    </div>
  )
}

function TabDisplay() {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 16 }}>Output Configuration</div>

      <SettingRow label="Primary output display">
        <select className="input" style={{ width: 200 }}>
          <option>Display 1 (Built-in)</option>
          <option>Display 2 (External)</option>
          <option>Mirrored</option>
        </select>
      </SettingRow>

      <SettingRow label="Output resolution">
        <select className="input" style={{ width: 200 }}>
          <option>1920 × 1080 (Full HD)</option>
          <option>1280 × 720 (HD)</option>
          <option>3840 × 2160 (4K)</option>
        </select>
      </SettingRow>

      <SettingRow label="Show on startup">
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
          <input type="checkbox" defaultChecked />
          <span style={{ fontSize: 13, color: 'var(--text)' }}>Open on last used display</span>
        </label>
      </SettingRow>

      <SettingRow label="Aspect ratio">
        <select className="input" style={{ width: 200 }}>
          <option>16:9 (Widescreen)</option>
          <option>4:3 (Standard)</option>
          <option>21:9 (Ultrawide)</option>
        </select>
      </SettingRow>
    </div>
  )
}

function TabCCLI() {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 16 }}>CCLI License</div>

      <SettingRow label="CCLI License Number">
        <input className="input" defaultValue={CDI_DATA.ccli} style={{ width: 200 }} placeholder="Enter license number" />
      </SettingRow>

      <SettingRow label="Church name">
        <input className="input" defaultValue="Champion Dynamics International" style={{ width: 200 }} />
      </SettingRow>

      <SettingRow label="License type">
        <select className="input" style={{ width: 200 }}>
          <option>SongSelect</option>
          <option>Streaming Plus</option>
        </select>
      </SettingRow>

      <div style={{ marginTop: 24, padding: 16, background: 'var(--bg)', borderRadius: 8, border: '1px solid var(--border)' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', marginBottom: 4 }}>About CCLI</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>
          CCLI licenses are required to legally display copyrighted song lyrics in a public worship setting.
          Contact your CCLI representative to verify your license covers projected display.
        </div>
      </div>
    </div>
  )
}

function TabBibles() {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 16 }}>Bible Translations</div>

      {['ESV', 'NIV', 'KJV', 'NKJV', 'NLT'].map(t => (
        <SettingRow key={t} label={t}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="checkbox" defaultChecked={['ESV', 'NIV', 'KJV'].includes(t)} />
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Enabled</span>
          </label>
        </SettingRow>
      ))}

      <SettingRow label="Default translation">
        <select className="input" style={{ width: 160 }}>
          <option>ESV</option>
          <option>NIV</option>
          <option>KJV</option>
          <option>NKJV</option>
        </select>
      </SettingRow>
    </div>
  )
}

function TabAppearance() {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 16 }}>Appearance</div>

      <SettingRow label="Theme">
        <select className="input" style={{ width: 160 }}>
          <option>Light (CDI)</option>
          <option>Dark</option>
          <option>System</option>
        </select>
      </SettingRow>

      <SettingRow label="Lyric font size">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input type="range" min={32} max={96} defaultValue={56} style={{ width: 120 }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)', width: 36 }}>56px</span>
        </div>
      </SettingRow>

      <SettingRow label="Transition style">
        <select className="input" style={{ width: 160 }}>
          <option>Instant</option>
          <option>Fade (0.3s)</option>
          <option>Fade (0.5s)</option>
        </select>
      </SettingRow>

      <SettingRow label="Lyric alignment">
        <select className="input" style={{ width: 160 }}>
          <option>Center</option>
          <option>Left</option>
          <option>Right</option>
        </select>
      </SettingRow>
    </div>
  )
}

function TabShortcuts() {
  return (
    <div>
      <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 16 }}>Keyboard Shortcuts</div>

      {SHORTCUTS.map(({ keys, desc }) => (
        <div key={keys} style={{ display: 'flex', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontFamily: 'monospace', fontSize: 12, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 8px', minWidth: 120, display: 'inline-block' }}>
            {keys}
          </span>
          <span style={{ fontSize: 13, color: 'var(--text)', marginLeft: 20 }}>{desc}</span>
        </div>
      ))}
    </div>
  )
}

function TabAbout() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 0', gap: 16 }}>
      <div style={{
        width: 64, height: 64, borderRadius: 16,
        background: 'var(--navy)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <svg viewBox="0 0 40 40" width={40} height={40} fill="none">
          <polygon points="20,4 36,36 4,36" fill="#F97316" opacity={0.9} />
          <polygon points="20,14 28,32 12,32" fill="#fff" opacity={0.15} />
        </svg>
      </div>

      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--navy)', letterSpacing: '-0.02em' }}>CDI Worship</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Version {CDI_DATA.version}</div>
      </div>

      <div style={{ fontSize: 12, color: 'var(--text-muted)', textAlign: 'center', maxWidth: 320, lineHeight: 1.6 }}>
        Church presentation software for Champion Dynamics International Ministries.
        Built for worship teams who want reliable, fast, professional slides.
      </div>

      <div style={{ padding: '12px 24px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg)', fontSize: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
        © {new Date().getFullYear()} Champion Dynamics International
      </div>
    </div>
  )
}

export default function SettingsScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('display')

  const renderTab = () => {
    switch (activeTab) {
      case 'display': return <TabDisplay />
      case 'ccli': return <TabCCLI />
      case 'bibles': return <TabBibles />
      case 'appearance': return <TabAppearance />
      case 'shortcuts': return <TabShortcuts />
      case 'about': return <TabAbout />
    }
  }

  return (
    <div className="screen-content" style={{ display: 'grid', gridTemplateColumns: '180px 1fr', height: '100%', gap: '1px', background: 'var(--border)' }}>
      {/* Tab rail */}
      <div style={{ background: 'var(--surface)', padding: '16px 0' }}>
        <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', padding: '0 16px 12px' }}>
          Settings
        </div>
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: '9px 16px',
              fontSize: 13,
              fontWeight: activeTab === tab.id ? 600 : 400,
              color: activeTab === tab.id ? 'var(--navy)' : 'var(--text)',
              background: activeTab === tab.id ? 'rgba(30,36,112,0.07)' : 'transparent',
              border: 'none',
              borderLeft: `3px solid ${activeTab === tab.id ? 'var(--navy)' : 'transparent'}`,
              cursor: 'pointer',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ background: 'var(--surface)', padding: 32, overflowY: 'auto' }}>
        <div style={{ maxWidth: 560 }}>
          {renderTab()}
        </div>
      </div>
    </div>
  )
}
