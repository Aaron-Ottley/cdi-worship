import { useState, useMemo } from 'react'
import type { CDIData } from '../../types'

interface Props { data: CDIData }

// Mock verse text per verse number so the preview shows real content.
// In production this would come from API.Bible or the local scripture cache.
const ROMANS_8_VERSES: Record<number, string> = {
  28: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose.",
  29: "For those God foreknew he also predestined to be conformed to the image of his Son, that he might be the firstborn among many brothers and sisters.",
  30: "And those he predestined, he also called; those he called, he also justified; those he justified, he also glorified.",
}

const CHAPTER_COUNTS: Record<string, number> = {
  Romans: 16, John: 21, Psalms: 150, Matthew: 28, Genesis: 50,
  Revelation: 22, Isaiah: 66, Luke: 24, Acts: 28, Ephesians: 6,
}

export default function ScriptureScreen({ data }: Props) {
  const [testament, setTestament] = useState<'OT' | 'NT'>('NT')
  const [book, setBook] = useState('Romans')
  const [chapter, setChapter] = useState(8)
  const [vStart, setVStart] = useState(28)
  const [vEnd, setVEnd] = useState(30)
  const [translation, setTranslation] = useState('NIV')
  const books = data.bible[testament]
  const chapterCount = CHAPTER_COUNTS[book] || 20
  const verseCount = book === 'Romans' && chapter === 8 ? 39 : 31

  // Build the slide preview list — each verse gets its own slide with footerText
  const previewSlides = useMemo(() => {
    const verses = Array.from({ length: vEnd - vStart + 1 }, (_, i) => vStart + i)
    return verses.map(v => ({
      verse: v,
      text: ROMANS_8_VERSES[v] || `[${book} ${chapter}:${v} · ${translation}]`,
      // Per-slide footer — OpenLP pattern: each slide shows its own verse ref
      footerText: `${book} ${chapter}:${v} (${translation})`,
    }))
  }, [book, chapter, vStart, vEnd, translation])

  function handleVerseClick(n: number) {
    if (n <= vStart) setVStart(n)
    else setVEnd(n)
  }

  return (
    <>
      <div className="work-head">
        <div>
          <h1>Scripture</h1>
          <div className="subtitle">
            {book} {chapter}:{vStart}{vEnd !== vStart ? `–${vEnd}` : ''} · {translation}
            {' '}· {vEnd - vStart + 1} slide{vEnd - vStart + 1 !== 1 ? 's' : ''}
          </div>
        </div>
        <div className="head-actions">
          <div className="seg">
            {['NIV', 'NKJV', 'ESV', 'KJV', 'NLT'].map(t => (
              <button key={t} className={translation === t ? 'active' : ''} onClick={() => setTranslation(t)}>{t}</button>
            ))}
          </div>
          <button className="btn btn-primary">Add to setlist</button>
        </div>
      </div>

      <div className="work-body">
        {/* ── Book picker ── */}
        <div className="scripture-step">
          <div className="seg" style={{ marginBottom: 14 }}>
            <button className={testament === 'OT' ? 'active' : ''} onClick={() => { setTestament('OT'); setBook(data.bible.OT[0]); }}>
              Old Testament
            </button>
            <button className={testament === 'NT' ? 'active' : ''} onClick={() => { setTestament('NT'); setBook(data.bible.NT[0]); }}>
              New Testament
            </button>
          </div>
          <span className="label">Book</span>
          <div className="book-grid">
            {books.map(b => (
              <button
                key={b}
                className={`book-btn${b === book ? ' selected' : ''}`}
                onClick={() => { setBook(b); setChapter(1); setVStart(1); setVEnd(1); }}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        {/* ── Chapter picker ── */}
        <div className="scripture-step">
          <span className="label">{book} · Chapter</span>
          <div className="chapter-grid">
            {Array.from({ length: chapterCount }, (_, i) => i + 1).map(n => (
              <button
                key={n}
                className={`chapter-btn${chapter === n ? ' selected' : ''}`}
                onClick={() => { setChapter(n); setVStart(1); setVEnd(1); }}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* ── Verse range picker ── */}
        <div className="scripture-step">
          <span className="label">{book} {chapter} · Verses — click start then end of range</span>
          <div className="verse-grid">
            {Array.from({ length: verseCount }, (_, i) => i + 1).map(n => {
              const inRange = n >= vStart && n <= vEnd
              const isEdge = n === vStart || n === vEnd
              return (
                <button
                  key={n}
                  className={`chapter-btn${inRange ? ' range' : ''}${isEdge ? ' selected' : ''}`}
                  onClick={() => handleVerseClick(n)}
                >
                  {n}
                </button>
              )
            })}
          </div>
        </div>

        {/* ── Slide preview with per-slide footer ── */}
        <div className="scripture-step">
          <span className="label">
            Slide preview · {previewSlides.length} slide{previewSlides.length !== 1 ? 's' : ''}
            {' '}· each slide shows its verse reference as a footer
          </span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
            {previewSlides.map(s => (
              <div
                key={s.verse}
                style={{
                  padding: '10px 14px',
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  background: 'var(--surface)',
                }}
              >
                <div style={{ fontSize: 13, lineHeight: 1.6, color: 'var(--text)' }}>
                  {s.text}
                </div>
                <div style={{
                  marginTop: 6,
                  font: '500 10px/1 var(--font-ui)',
                  color: 'var(--flame)',
                  letterSpacing: '0.05em',
                }}>
                  {s.footerText}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Action bar ── */}
        <div style={{
          marginTop: 24, padding: '16px 20px',
          border: '1px solid var(--border)', borderRadius: 6,
          background: 'var(--surface)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ font: '600 10px/1 var(--font-ui)', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 6 }}>
              Selection
            </div>
            <div style={{ fontSize: 15, fontWeight: 500 }}>
              {book} {chapter}:{vStart}{vEnd !== vStart ? `–${vEnd}` : ''} · {translation}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>
              {previewSlides.length} slide{previewSlides.length !== 1 ? 's' : ''} · verse reference shown on each slide
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn">Add to setlist</button>
            <button className="btn btn-flame">Send first verse live</button>
          </div>
        </div>
      </div>
    </>
  )
}
