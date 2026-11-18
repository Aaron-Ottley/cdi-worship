import { useMemo } from 'react'
import { IcPlus, IcGrip, IcMusic, IcBook, IcPresentation, IcMegaphone, IcImage } from '../../icons'
import { slidesForItem, ccliFooter } from '../../data'
import type { CDIData, ServiceItem, Slide, SectionType } from '../../types'

// ─── Type icon ────────────────────────────────────────────────────────────────
function TypeIcon({ kind, size = 14 }: { kind: string; size?: number }) {
  const map: Record<string, React.ComponentType<{ size?: number }>> = {
    song: IcMusic, scripture: IcBook, sermon: IcPresentation,
    announcement: IcMegaphone, image: IcImage,
  }
  const Icon = map[kind] || IcMusic
  return <span className={`cdi-typeicon ${kind}`}><Icon size={size} /></span>
}

// ─── Section type colour chip ─────────────────────────────────────────────────
const SECTION_COLORS: Record<SectionType, string> = {
  verse:       'var(--navy)',
  chorus:      'var(--flame)',
  bridge:      '#7C3AED',
  'pre-chorus':'#0891B2',
  intro:       '#16A34A',
  ending:      '#9F1239',
  other:       'var(--text-muted)',
}
const SECTION_LABELS: Record<SectionType, string> = {
  verse: 'V', chorus: 'C', bridge: 'Br', 'pre-chorus': 'PC',
  intro: 'In', ending: 'End', other: '?',
}

function SectionDot({ type }: { type: SectionType }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: 16, height: 16, borderRadius: 3,
      background: SECTION_COLORS[type] + '22',
      color: SECTION_COLORS[type],
      font: '700 8px/1 var(--font-ui)',
      flexShrink: 0,
    }}>
      {SECTION_LABELS[type]}
    </span>
  )
}

// ─── Slide thumb body ─────────────────────────────────────────────────────────
function SlideThumbBody({ slide }: { slide: Slide }) {
  if (slide.kind === 'lyric')
    return <div className="tile-thumb-text">{(slide.text || '').split('\n').slice(0, 3).join('\n')}</div>
  if (slide.kind === 'scripture')
    return (
      <div className="tile-thumb-text" style={{ textTransform: 'none', fontWeight: 300, letterSpacing: 0 }}>
        {(slide.text || '').slice(0, 60)}…
      </div>
    )
  if (slide.kind === 'title' || slide.kind === 'body' || slide.kind === 'bullets')
    return <div className="tile-thumb-text">{slide.title}</div>
  return null
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  data: CDIData
  service: ServiceItem[]
  selectedItemId: string
  setSelectedItemId: (id: string) => void
  liveItemId: string
  liveSlideId: string
  onSendToLive: (itemId: string, slideId: string) => void
}

export default function SetlistScreen({
  data, service, selectedItemId, setSelectedItemId,
  liveItemId, liveSlideId, onSendToLive,
}: Props) {
  const selected = service.find(s => s.id === selectedItemId)
  const slides = useMemo(
    () => selected ? slidesForItem(selected, data) : [],
    [selected, data]
  )

  // Build the verse-order preview strip for the selected song
  const verseOrderStrip = useMemo(() => {
    if (selected?.type !== 'song' || !selected.verseOrder?.length) return null
    const sectionMap = new Map((selected.sections || []).map(s => [s.id, s]))
    return selected.verseOrder.map(id => sectionMap.get(id)).filter(Boolean)
  }, [selected])

  const footer = selected?.type === 'song' ? ccliFooter(selected) : null

  return (
    <>
      <div className="work-head">
        <div>
          <h1>Setlist Builder</h1>
          <div className="subtitle">{service.length} items · drag to reorder · click a section tile to send live</div>
        </div>
        <div className="head-actions">
          <button className="btn">
            <span style={{ display: 'inline-flex' }}><IcPlus size={13} /></span> Add item
          </button>
          <button className="btn">Notes</button>
          <button className="btn btn-primary">Send to projector</button>
        </div>
      </div>

      <div className="work-body">
        <div className="setlist-grid">

          {/* ── Left: Service item list ── */}
          <div className="panel">
            <div className="panel-head">
              <span>Service items · {service.length}</span>
              <div className="actions">
                <button className="btn btn-ghost" style={{ height: 24, fontSize: 11 }}>Reorder</button>
              </div>
            </div>
            <div className="panel-body">
              {service.map((item, i) => {
                const isSel = item.id === selectedItemId
                const isLive = item.id === liveItemId
                const slideCount = slidesForItem(item, data).length
                return (
                  <div
                    key={item.id}
                    className={`svc-row${isSel ? ' selected' : ''}${isLive ? ' live' : ''}`}
                    onClick={() => setSelectedItemId(item.id)}
                  >
                    <span className="grip"><IcGrip size={11} /></span>
                    <span className="num">{i + 1}</span>
                    <TypeIcon kind={item.type} size={13} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: isSel ? 600 : 500 }}>{item.title}</div>
                      {(item.author || item.notes || item.reference) && (
                        <div className="meta">
                          {[item.author, item.reference, item.notes].filter(Boolean).join(' · ')}
                        </div>
                      )}
                      {/* CCLI number shown inline on songs */}
                      {item.type === 'song' && item.ccliNumber && (
                        <div style={{ font: '400 9px/1.4 var(--font-ui)', color: 'var(--text-muted)', opacity: 0.7 }}>
                          CCLI #{item.ccliNumber}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                      {isLive && <span className="tag" style={{ background: 'var(--flame-soft)', color: 'var(--flame)' }}>● LIVE</span>}
                      <span className="tag">{slideCount}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* ── Right: Section tiles ── */}
          <div className="panel">
            <div className="panel-head">
              <span>Sections · {selected?.title || '—'}</span>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span className="kbd">↵</span>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Live</span>
              </div>
            </div>

            {/* Verse-order strip for songs */}
            {verseOrderStrip && (
              <div style={{
                display: 'flex', gap: 4, flexWrap: 'wrap',
                padding: '6px 12px', borderBottom: '1px solid var(--border)',
                background: 'var(--bg)',
              }}>
                <span style={{ font: '600 9px/1.6 var(--font-ui)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginRight: 4 }}>
                  Order:
                </span>
                {verseOrderStrip.map((sec, i) => sec && (
                  <span key={i} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 3,
                    padding: '1px 5px', borderRadius: 3,
                    background: SECTION_COLORS[sec.sectionType] + '15',
                    border: `1px solid ${SECTION_COLORS[sec.sectionType]}44`,
                    font: '500 10px/1.5 var(--font-ui)',
                    color: SECTION_COLORS[sec.sectionType],
                  }}>
                    {sec.label}
                  </span>
                ))}
              </div>
            )}

            <div className="panel-body">
              <div className="tile-grid">
                {slides.length === 0 && (
                  <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: 12 }}>
                    Select an item above to see its slides
                  </div>
                )}
                {slides.map(sl => {
                  const isLv = liveItemId === selectedItemId && liveSlideId === sl.id
                  // Find the section type for this slide (songs only)
                  const secId = sl.id.split('_')[1]
                  const section = selected?.sections?.find(s => s.id === secId)

                  return (
                    <button
                      key={sl.id}
                      className={`tile${isLv ? ' live' : ''}`}
                      onClick={() => onSendToLive(selectedItemId, sl.id)}
                    >
                      <div className="tile-thumb"><SlideThumbBody slide={sl} /></div>
                      <div className="tile-foot">
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          {section && <SectionDot type={section.sectionType} />}
                          {sl.label}
                        </span>
                        {isLv ? <span style={{ color: 'var(--flame)' }}>● LIVE</span> : null}
                      </div>
                    </button>
                  )
                })}
              </div>

              {/* CCLI copyright footer */}
              {footer && (
                <div style={{
                  margin: '12px 0 4px',
                  padding: '6px 10px',
                  borderRadius: 6,
                  background: 'var(--bg)',
                  font: '400 10px/1.5 var(--font-ui)',
                  color: 'var(--text-muted)',
                }}>
                  {footer}
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  )
}
