import { useState, useEffect, useRef } from 'react'
import { CDI_DATA } from '../data'
import type { Screen } from '../types'

interface Props {
  onClose: () => void
  onNavigate: (screen: Screen) => void
}

interface Result {
  group: string
  icon: string
  title: string
  sub: string
  kbd?: string
  action?: () => void
}

function buildResults(query: string, onNavigate: (s: Screen) => void, onClose: () => void): Result[] {
  const q = query.toLowerCase()

  const nav: Result[] = [
    { group: 'Navigate', icon: '☰', title: 'Setlist', sub: 'Go to setlist screen', kbd: '⌘1', action: () => { onNavigate('setlist'); onClose() } },
    { group: 'Navigate', icon: '♪', title: 'Songs', sub: 'Browse song library', kbd: '⌘2', action: () => { onNavigate('songs'); onClose() } },
    { group: 'Navigate', icon: '✦', title: 'Scripture', sub: 'Open bible picker', kbd: '⌘3', action: () => { onNavigate('scripture'); onClose() } },
    { group: 'Navigate', icon: '◈', title: 'Sermon', sub: 'Edit sermon slides', kbd: '⌘4', action: () => { onNavigate('sermon'); onClose() } },
    { group: 'Navigate', icon: '⬡', title: 'Announcements', sub: 'Edit announcement slides', kbd: '⌘5', action: () => { onNavigate('announce'); onClose() } },
    { group: 'Navigate', icon: '▣', title: 'Media', sub: 'Open media library', kbd: '⌘6', action: () => { onNavigate('media'); onClose() } },
    { group: 'Navigate', icon: '⚙', title: 'Settings', sub: 'Open settings', kbd: '⌘7', action: () => { onNavigate('settings'); onClose() } },
  ]

  const songs: Result[] = CDI_DATA.songLibrary.slice(0, 6).map(s => ({
    group: 'Songs',
    icon: '♪',
    title: s.title,
    sub: `${s.author} · Key of ${s.key} · ${s.tempo} BPM`,
    action: () => { onNavigate('songs'); onClose() },
  }))

  const actions: Result[] = [
    { group: 'Actions', icon: '⊕', title: 'New blank slide', sub: 'Add a blank slide to current item', action: onClose },
    { group: 'Actions', icon: '⟳', title: 'Reload song library', sub: 'Refresh from cloud', action: onClose },
  ]

  const all = [...nav, ...songs, ...actions]

  if (!q) return all.slice(0, 12)

  return all.filter(r =>
    r.title.toLowerCase().includes(q) ||
    r.sub.toLowerCase().includes(q) ||
    r.group.toLowerCase().includes(q)
  ).slice(0, 12)
}

export default function CommandPalette({ onClose, onNavigate }: Props) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const results = buildResults(query, onNavigate, onClose)

  // Group results
  const grouped: Record<string, Result[]> = {}
  for (const r of results) {
    if (!grouped[r.group]) grouped[r.group] = []
    grouped[r.group].push(r)
  }

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    setSelected(0)
  }, [query])

  const flatResults = results

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSelected(s => Math.min(s + 1, flatResults.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSelected(s => Math.max(s - 1, 0)) }
    if (e.key === 'Enter') {
      const r = flatResults[selected]
      if (r?.action) r.action()
    }
  }

  let flatIdx = 0

  return (
    <div
      className="cmd-overlay"
      onClick={onClose}
    >
      <div
        className="cmd-panel"
        onClick={e => e.stopPropagation()}
        onKeyDown={handleKey}
      >
        {/* Search input */}
        <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth={2}>
            <circle cx={11} cy={11} r={8} />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type a command or search…"
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: 14,
              color: 'var(--text)',
              background: 'transparent',
            }}
          />
          <kbd style={{ fontSize: 11, color: 'var(--text-muted)', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 4, padding: '2px 6px' }}>Esc</kbd>
        </div>

        {/* Results */}
        <div style={{ overflowY: 'auto', maxHeight: 360 }}>
          {Object.entries(grouped).map(([group, items]) => (
            <div key={group}>
              <div style={{ padding: '8px 16px 4px', fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
                {group}
              </div>
              {items.map(item => {
                const idx = flatIdx++
                const isSelected = idx === selected
                return (
                  <div
                    key={`${group}-${item.title}`}
                    onClick={() => item.action?.()}
                    onMouseEnter={() => setSelected(idx)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '8px 16px',
                      cursor: 'pointer',
                      background: isSelected ? 'var(--navy)' : 'transparent',
                      color: isSelected ? '#fff' : 'var(--text)',
                    }}
                  >
                    <span style={{ width: 20, textAlign: 'center', fontSize: 13, opacity: 0.7, flexShrink: 0 }}>{item.icon}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500 }}>{item.title}</div>
                      <div style={{ fontSize: 11, opacity: 0.6, marginTop: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.sub}</div>
                    </div>
                    {item.kbd && (
                      <kbd style={{
                        fontSize: 10,
                        background: isSelected ? 'rgba(255,255,255,0.15)' : 'var(--bg)',
                        border: `1px solid ${isSelected ? 'rgba(255,255,255,0.2)' : 'var(--border)'}`,
                        borderRadius: 4,
                        padding: '2px 6px',
                        color: isSelected ? '#fff' : 'var(--text-muted)',
                        flexShrink: 0,
                      }}>
                        {item.kbd}
                      </kbd>
                    )}
                  </div>
                )
              })}
            </div>
          ))}

          {results.length === 0 && (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
              No results for "{query}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '8px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 16, fontSize: 11, color: 'var(--text-muted)' }}>
          <span><kbd style={{ fontFamily: 'inherit' }}>↑↓</kbd> Navigate</span>
          <span><kbd style={{ fontFamily: 'inherit' }}>↵</kbd> Select</span>
          <span><kbd style={{ fontFamily: 'inherit' }}>Esc</kbd> Close</span>
        </div>
      </div>
    </div>
  )
}
