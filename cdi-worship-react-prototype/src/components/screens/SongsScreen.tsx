import { useState, useMemo } from 'react'
import { IcSearch } from '../../icons'
import type { CDIData, SectionType } from '../../types'

// ─── Section type colour chips ────────────────────────────────────────────────
const SECTION_COLORS: Record<SectionType, string> = {
  verse:       'var(--navy)',
  chorus:      'var(--flame)',
  bridge:      '#7C3AED',
  'pre-chorus':'#0891B2',
  intro:       '#16A34A',
  ending:      '#9F1239',
  other:       'var(--text-muted)',
}

function SectionChip({ type }: { type: SectionType }) {
  const label: Record<SectionType, string> = {
    verse: 'V', chorus: 'C', bridge: 'Br', 'pre-chorus': 'PC',
    intro: 'In', ending: 'End', other: '?',
  }
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: 20, height: 20, borderRadius: 4,
      background: SECTION_COLORS[type] + '22',
      color: SECTION_COLORS[type],
      font: '700 9px/1 var(--font-ui)',
      letterSpacing: '0.04em',
      flexShrink: 0,
    }}>
      {label[type]}
    </span>
  )
}

interface Props { data: CDIData }

export default function SongsScreen({ data }: Props) {
  const [sel, setSel] = useState('l1')
  const [q, setQ] = useState('')
  const [topicFilter, setTopicFilter] = useState<string | null>(null)

  // Collect all unique topics across the library
  const allTopics = useMemo(() => {
    const t = new Set<string>()
    data.songLibrary.forEach(s => s.topics?.forEach(tp => t.add(tp)))
    return Array.from(t).sort()
  }, [data.songLibrary])

  const filtered = useMemo(() =>
    data.songLibrary.filter(s => {
      const qLower = q.toLowerCase()
      const matchesQ = !q ||
        s.title.toLowerCase().includes(qLower) ||
        s.author.toLowerCase().includes(qLower) ||
        (s.alternateTitle || '').toLowerCase().includes(qLower) ||
        (s.searchTitle || '').includes(qLower) ||
        (s.ccliNumber || '').includes(qLower)
      const matchesTopic = !topicFilter || (s.topics || []).includes(topicFilter)
      return matchesQ && matchesTopic
    }),
  [data.songLibrary, q, topicFilter])

  const song = data.songLibrary.find(s => s.id === sel)

  // Pull live sections from setlist if available, otherwise fall back to library stub
  const setlistEntry = data.setlist.find(it => it.title === song?.title)
  const sections = setlistEntry?.sections || []

  // Build ordered display — use verseOrder if available
  const orderedSections = useMemo(() => {
    if (!setlistEntry) return sections
    if (setlistEntry.verseOrder?.length) {
      const map = new Map(sections.map(s => [s.id, s]))
      // Deduplicate for preview (library view shows unique sections, not repeats)
      const seen = new Set<string>()
      return setlistEntry.verseOrder
        .filter(id => { if (seen.has(id)) return false; seen.add(id); return true })
        .map(id => map.get(id))
        .filter(Boolean) as typeof sections
    }
    return sections
  }, [sections, setlistEntry])

  return (
    <>
      <div className="work-head">
        <div>
          <h1>Song Library</h1>
          <div className="subtitle">
            {data.songLibrary.length} songs · {filtered.length} shown
            {topicFilter ? ` · ${topicFilter}` : ''}
            {' '}· CCLI logged automatically when sent live
          </div>
        </div>
        <div className="head-actions">
          <button className="btn">Import…</button>
          <button className="btn btn-primary">Add song</button>
        </div>
      </div>

      <div className="work-body">
        <div className="split-2">
          {/* ── Left: Search + List ── */}
          <div className="panel">
            <div className="panel-head" style={{ flexDirection: 'column', gap: 6, padding: '6px var(--s-3)', alignItems: 'stretch' }}>
              <div className="search" style={{ flex: 1 }}>
                <span className="ico"><IcSearch size={13} /></span>
                <input
                  className="input"
                  style={{ height: 26, fontSize: 12 }}
                  placeholder="Search title, author, CCLI #…"
                  value={q}
                  onChange={e => setQ(e.target.value)}
                />
              </div>
              {/* Topic filter chips */}
              {allTopics.length > 0 && (
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {allTopics.map(tp => (
                    <button
                      key={tp}
                      onClick={() => setTopicFilter(topicFilter === tp ? null : tp)}
                      style={{
                        padding: '2px 7px', borderRadius: 4, border: 'none', cursor: 'pointer',
                        font: '500 10px/1.5 var(--font-ui)',
                        background: topicFilter === tp ? 'var(--flame)' : 'var(--bg)',
                        color: topicFilter === tp ? '#fff' : 'var(--text-muted)',
                      }}
                    >
                      {tp}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="panel-body">
              {filtered.map(s => (
                <div
                  key={s.id}
                  className={`song-list-row${sel === s.id ? ' selected' : ''}`}
                  onClick={() => setSel(s.id)}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: sel === s.id ? 600 : 500 }}>{s.title}</div>
                    <div className="meta">
                      {s.author}
                      {s.ccliNumber && (
                        <span style={{ marginLeft: 6, opacity: 0.55, fontSize: 10 }}>
                          #{s.ccliNumber}
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2, flexShrink: 0 }}>
                    <span className="key">{s.key}</span>
                    <span style={{ font: '400 10px/1 var(--font-ui)', color: 'var(--text-muted)' }}>{s.tempo} bpm</span>
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: 12 }}>
                  No songs match "{q}"
                </div>
              )}
            </div>
          </div>

          {/* ── Right: Song Detail ── */}
          <div className="panel">
            {song ? (
              <>
                <div className="detail-head">
                  <h2>{song.title}</h2>
                  {song.alternateTitle && (
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 1, marginBottom: 2 }}>
                      aka "{song.alternateTitle}"
                    </div>
                  )}

                  {/* Authors with roles */}
                  {(song.authors || []).length > 0 ? (
                    <div className="meta" style={{ marginBottom: 4 }}>
                      {song.authors!.map((a, i) => (
                        <span key={i}>
                          {a.name}
                          <span style={{ opacity: 0.5, fontSize: 10, marginLeft: 3 }}>({a.role})</span>
                          {i < song.authors!.length - 1 ? ', ' : ''}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="meta">{song.author}</div>
                  )}

                  <div className="detail-meta-row">
                    <span>Key<strong>{song.key}</strong></span>
                    <span>Tempo<strong>{song.tempo} bpm</strong></span>
                    <span>Sections<strong>{song.sections}</strong></span>
                    <span>Last used<strong>{song.lastUsed}</strong></span>
                  </div>

                  {/* CCLI + copyright row */}
                  {(song.ccliNumber || song.copyright) && (
                    <div style={{
                      marginTop: 8, padding: '6px 8px', borderRadius: 6,
                      background: 'var(--bg)', fontSize: 10, color: 'var(--text-muted)',
                      lineHeight: 1.5,
                    }}>
                      {song.copyright && <div>{song.copyright}</div>}
                      {song.ccliNumber && <div style={{ marginTop: 2 }}>CCLI Song # {song.ccliNumber}</div>}
                    </div>
                  )}

                  {/* Topics */}
                  {(song.topics || []).length > 0 && (
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 8 }}>
                      {song.topics!.map(tp => (
                        <span key={tp} style={{
                          padding: '2px 7px', borderRadius: 4,
                          background: 'var(--bg)', border: '1px solid var(--border)',
                          font: '500 10px/1.5 var(--font-ui)', color: 'var(--text-muted)',
                        }}>
                          {tp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Section tiles */}
                <div className="panel-body" style={{ padding: 'var(--s-5)' }}>
                  <div style={{
                    font: '600 10px/1 var(--font-ui)', letterSpacing: '0.14em',
                    textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12,
                  }}>
                    {setlistEntry?.verseOrder?.length
                      ? `Playback order · ${setlistEntry.verseOrder.length} slides`
                      : 'Sections preview'}
                  </div>

                  {orderedSections.length > 0 ? (
                    <div className="tile-grid" style={{ padding: 0 }}>
                      {orderedSections.map(sec => (
                        <div key={sec.id} className="tile">
                          <div className="tile-thumb">
                            <div className="tile-thumb-text">
                              {sec.lines?.[0]?.split('\n').slice(0, 3).join('\n') || sec.label}
                            </div>
                          </div>
                          <div className="tile-foot">
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <SectionChip type={sec.sectionType} />
                              {sec.label}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', padding: '8px 0' }}>
                      Add this song to the setlist to preview sections.
                    </div>
                  )}

                  {/* Verse order display */}
                  {setlistEntry?.verseOrder?.length && (
                    <div style={{ marginTop: 16 }}>
                      <div style={{
                        font: '600 10px/1 var(--font-ui)', letterSpacing: '0.14em',
                        textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8,
                      }}>
                        Verse order
                      </div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {setlistEntry.verseOrder.map((id, i) => {
                          const sec = setlistEntry.sections?.find(s => s.id === id)
                          if (!sec) return null
                          return (
                            <span key={i} style={{
                              display: 'inline-flex', alignItems: 'center', gap: 4,
                              padding: '3px 7px', borderRadius: 4,
                              background: 'var(--bg)', border: '1px solid var(--border)',
                              font: '500 11px/1.4 var(--font-ui)',
                            }}>
                              <SectionChip type={sec.sectionType} />
                              {sec.label}
                            </span>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div style={{ padding: 24, color: 'var(--text-muted)', fontSize: 12 }}>
                Select a song to see details.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
