import { useState } from 'react'
import { CDI_DATA } from '../../data'
import AudienceOutput from '../AudienceOutput'
import type { SermonSlide, AnnouncementSlide, AudState } from '../../types'

interface Props {
  kind: 'sermon' | 'announce'
}

function slideToState(slide: SermonSlide | AnnouncementSlide): AudState {
  const layout = slide.layout
  if (layout === 'title') return 'title'
  if (layout === 'scripture') return 'scripture'
  if (layout === 'title-body') return 'body'
  if (layout === 'bullets') return 'bullets'
  return 'blank'
}

function slideToPayload(slide: SermonSlide | AnnouncementSlide) {
  return {
    title: slide.title,
    subtitle: 'subtitle' in slide ? slide.subtitle : undefined,
    body: 'body' in slide ? slide.body : undefined,
    items: 'bullets' in slide ? slide.bullets : undefined,
    ref: 'reference' in slide ? (slide as SermonSlide).reference : undefined,
  }
}

export default function SlideEditor({ kind }: Props) {
  const slides: (SermonSlide | AnnouncementSlide)[] =
    kind === 'sermon' ? CDI_DATA.sermonSlides : CDI_DATA.announcements
  const [selected, setSelected] = useState(slides[0]?.id ?? '')

  const active = slides.find(s => s.id === selected) ?? slides[0]

  const layoutLabel = (layout: string) => {
    const map: Record<string, string> = {
      title: 'Title',
      scripture: 'Scripture',
      'title-body': 'Title + Body',
      bullets: 'Bullets',
      blank: 'Blank',
    }
    return map[layout] ?? layout
  }

  return (
    <div className="screen-content" style={{ display: 'grid', gridTemplateColumns: '220px 1fr 240px', gap: '1px', background: 'var(--border)', height: '100%' }}>
      {/* Slide list */}
      <div style={{ background: 'var(--surface)', overflowY: 'auto', padding: '12px 8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 8px 12px' }}>
          <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
            {kind === 'sermon' ? 'Sermon Slides' : 'Announcements'}
          </span>
          <button className="btn-ghost" style={{ padding: '2px 6px', fontSize: 11 }}>+ New</button>
        </div>

        {slides.map((slide, i) => {
          const isActive = slide.id === selected
          return (
            <div
              key={slide.id}
              onClick={() => setSelected(slide.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                borderRadius: 6,
                marginBottom: 2,
                cursor: 'pointer',
                background: isActive ? 'var(--navy)' : 'transparent',
                color: isActive ? '#fff' : 'var(--text)',
              }}
            >
              <span style={{ width: 20, fontSize: 11, opacity: 0.5, flexShrink: 0 }}>{i + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {slide.title || '(untitled)'}
                </div>
                <div style={{ fontSize: 10, opacity: 0.6, marginTop: 1 }}>{layoutLabel(slide.layout)}</div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Stage canvas */}
      <div style={{ background: '#111', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        {active ? (
          <div style={{ width: '100%', maxWidth: 640, aspectRatio: '16/9', background: '#000', borderRadius: 4, overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.6)' }}>
            <AudienceOutput state={slideToState(active)} payload={slideToPayload(active)} />
          </div>
        ) : (
          <div style={{ color: '#555', fontSize: 14 }}>No slide selected</div>
        )}

        <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
          {['Title', 'Scripture', 'Title + Body', 'Bullets', 'Blank'].map(label => (
            <button key={label} className="btn-ghost" style={{ fontSize: 11, padding: '4px 10px', color: '#aaa', borderColor: '#444' }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Properties panel */}
      <div style={{ background: 'var(--surface)', overflowY: 'auto', padding: 16 }}>
        {active ? (
          <>
            <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)', marginBottom: 12 }}>
              Slide Properties
            </div>

            <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Title</label>
            <input
              className="input"
              defaultValue={active.title ?? ''}
              style={{ width: '100%', marginBottom: 12, boxSizing: 'border-box' }}
              readOnly
            />

            {'subtitle' in active && (
              <>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Subtitle</label>
                <input
                  className="input"
                  defaultValue={active.subtitle ?? ''}
                  style={{ width: '100%', marginBottom: 12, boxSizing: 'border-box' }}
                  readOnly
                />
              </>
            )}

            {'body' in active && active.body && (
              <>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Body</label>
                <textarea
                  className="input"
                  defaultValue={active.body ?? ''}
                  rows={4}
                  style={{ width: '100%', marginBottom: 12, boxSizing: 'border-box', resize: 'vertical' }}
                  readOnly
                />
              </>
            )}

            {'bullets' in active && active.bullets && (
              <>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Bullets</label>
                {(active as SermonSlide).bullets?.map((b, i) => (
                  <input key={i} className="input" defaultValue={b} style={{ width: '100%', marginBottom: 6, boxSizing: 'border-box' }} readOnly />
                ))}
              </>
            )}

            {'reference' in active && active.reference && (
              <>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Scripture Ref</label>
                <input className="input" defaultValue={(active as SermonSlide).reference ?? ''} style={{ width: '100%', marginBottom: 12, boxSizing: 'border-box' }} readOnly />
              </>
            )}

            {'duration' in active && (
              <>
                <label style={{ display: 'block', fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>Duration (sec)</label>
                <input className="input" defaultValue={(active as AnnouncementSlide).duration} type="number" style={{ width: '100%', boxSizing: 'border-box' }} readOnly />
              </>
            )}
          </>
        ) : (
          <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: 8 }}>Select a slide to edit properties</div>
        )}
      </div>
    </div>
  )
}
