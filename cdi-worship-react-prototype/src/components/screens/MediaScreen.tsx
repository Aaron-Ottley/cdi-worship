import { useState } from 'react'
import { CDI_DATA } from '../../data'
import type { MediaItem } from '../../types'

type Filter = 'all' | 'image' | 'video'

const TONE_COLORS: Record<string, string> = {
  warm: '#F97316',
  cool: '#3B82F6',
  neutral: '#6B7280',
}

function MediaThumb({ item }: { item: MediaItem }) {
  const toneColor = TONE_COLORS[item.tone] ?? '#999'
  return (
    <div
      style={{
        aspectRatio: '16/9',
        borderRadius: 6,
        overflow: 'hidden',
        position: 'relative',
        background: `linear-gradient(135deg, ${toneColor}22, ${toneColor}55)`,
        border: '1px solid var(--border)',
        cursor: 'pointer',
      }}
    >
      {/* Stripe placeholder */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 8px, ${toneColor}18 8px, ${toneColor}18 9px)`,
      }} />

      {/* Kind badge */}
      <div style={{
        position: 'absolute', top: 6, right: 6,
        background: item.kind === 'video' ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.5)',
        color: '#fff',
        fontSize: 9,
        fontWeight: 700,
        letterSpacing: '0.08em',
        padding: '2px 6px',
        borderRadius: 3,
        textTransform: 'uppercase',
      }}>
        {item.kind === 'video' ? '▶ VIDEO' : 'IMG'}
      </div>

      {/* Tone dot */}
      <div style={{
        position: 'absolute', bottom: 6, left: 6,
        width: 8, height: 8, borderRadius: '50%',
        background: toneColor,
        boxShadow: `0 0 4px ${toneColor}`,
      }} />

      {/* Label */}
      <div style={{
        position: 'absolute', bottom: 6, left: 20,
        fontSize: 10, color: '#fff',
        textShadow: '0 1px 3px rgba(0,0,0,0.8)',
        fontWeight: 500,
        maxWidth: 120,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
      }}>
        {item.label}
      </div>
    </div>
  )
}

export default function MediaScreen() {
  const [filter, setFilter] = useState<Filter>('all')

  const items = CDI_DATA.media.filter(m =>
    filter === 'all' ? true : m.kind === filter
  )

  const counts = {
    all: CDI_DATA.media.length,
    image: CDI_DATA.media.filter(m => m.kind === 'image').length,
    video: CDI_DATA.media.filter(m => m.kind === 'video').length,
  }

  return (
    <div className="screen-content" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Toolbar */}
      <div style={{
        padding: '12px 20px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        background: 'var(--surface)',
        flexShrink: 0,
      }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', marginRight: 8 }}>Media Library</span>

        {(['all', 'image', 'video'] as Filter[]).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '4px 12px',
              borderRadius: 4,
              border: '1px solid',
              borderColor: filter === f ? 'var(--navy)' : 'var(--border)',
              background: filter === f ? 'var(--navy)' : 'transparent',
              color: filter === f ? '#fff' : 'var(--text-muted)',
              fontSize: 12,
              cursor: 'pointer',
              fontWeight: 500,
              textTransform: 'capitalize',
            }}
          >
            {f} {counts[f] > 0 && <span style={{ opacity: 0.7 }}>({counts[f]})</span>}
          </button>
        ))}

        <div style={{ flex: 1 }} />

        <div style={{
          fontSize: 11,
          color: 'var(--text-muted)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 12px',
          borderRadius: 4,
          border: '1px dashed var(--border)',
        }}>
          <span>⬆</span>
          <span>Import media</span>
        </div>
      </div>

      {/* Grid */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: 20,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: 12,
        alignContent: 'start',
      }}>
        {items.map(item => (
          <div key={item.id}>
            <MediaThumb item={item} />
            <div style={{ padding: '4px 2px 0', fontSize: 11, color: 'var(--text)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {item.label}
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)', fontSize: 13 }}>
            No {filter} files in library
          </div>
        )}
      </div>

      {/* Hint bar */}
      <div style={{
        padding: '8px 20px',
        borderTop: '1px solid var(--border)',
        fontSize: 11,
        color: 'var(--text-muted)',
        background: 'var(--surface)',
        flexShrink: 0,
      }}>
        Drag any item to the setlist to add it to the service
      </div>
    </div>
  )
}
