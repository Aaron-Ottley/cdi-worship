// ─── Navigation & App State ────────────────────────────────────────────────

export type Screen = 'setlist' | 'songs' | 'scripture' | 'sermon' | 'announce' | 'media' | 'settings'
export type Mode = 'build' | 'live'

// ─── Display / Rendering ────────────────────────────────────────────────────

export type AudState = 'blank' | 'logo' | 'lyric' | 'scripture' | 'title' | 'body' | 'bullets'
export type MediaTone = 'warm' | 'cool' | 'neutral'

/**
 * Content-level classification of a setlist item.
 * Separate from MediaType so a song CAN have a video background
 * without becoming a 'video' content type.
 */
export type ItemKind = 'song' | 'scripture' | 'sermon' | 'announcement' | 'image' | 'video'

/** Rendering-level media type — drives the display engine layer stack */
export type MediaType = 'text' | 'image' | 'video' | 'stream'

// ─── Song Section Types (OpenLP VerseType pattern) ──────────────────────────

/**
 * Machine-readable section type — enables colour-coding, filtering, and
 * automatic verse-order display in the setlist builder.
 * Matches OpenLP's VerseType enum: v/c/b/p/i/e/o
 */
export type SectionType =
  | 'verse'
  | 'chorus'
  | 'bridge'
  | 'pre-chorus'
  | 'intro'
  | 'ending'
  | 'other'

/** A single named section within a song (verse, chorus, bridge, etc.) */
export interface SongSection {
  id: string
  /** Human-readable label shown in the setlist UI, e.g. "Verse 1", "Chorus" */
  label: string
  /** Machine-readable section type for filtering, colour-coding, reordering */
  sectionType: SectionType
  /** Section number within its type — "Verse 2" → sectionType: 'verse', sectionNumber: 2 */
  sectionNumber: number
  /** Lines of lyrics for this section */
  lines?: string[]
}

// ─── Slide (single projected screen unit) ───────────────────────────────────

export interface Slide {
  id: string
  kind: AudState
  label: string
  text?: string
  ref?: string
  title?: string
  subtitle?: string
  body?: string
  bullets?: string[]
  /**
   * Per-slide footer text (OpenLP: footer_html per slide).
   * Enables scripture slides to show individual verse refs:
   * "John 3:16 (NIV)", "John 3:17 (NIV)", etc.
   */
  footerText?: string
}

// ─── Author (OpenLP AuthorType pattern) ─────────────────────────────────────

/** Differentiates lyricist from composer — required for accurate CCLI reporting */
export type AuthorRole = 'words' | 'music' | 'words+music' | 'translation'

export interface SongAuthor {
  name: string
  role: AuthorRole
}

// ─── Song Library ────────────────────────────────────────────────────────────

export interface SongbookEntry {
  /** Hymnal or songbook title, e.g. "Hymns of Praise" */
  book: string
  publisher?: string
  /** Hymnal number, e.g. "120" or "550A" */
  entry: string
}

export interface SongLibraryItem {
  id: string
  title: string
  /** Primary display name — kept for backward compat; prefer authors[] for full detail */
  author: string
  /** Structured author list with roles for CCLI reporting accuracy */
  authors?: SongAuthor[]
  /** Secondary title or first line — searched alongside title */
  alternateTitle?: string
  key: string
  tempo: number
  sections: number
  lastUsed: string
  /** CCLI song number for SongSelect compliance reporting */
  ccliNumber?: string
  /** Full copyright string, e.g. "© 2001 Hillsong Publishing" */
  copyright?: string
  /** Thematic tags for library filtering, e.g. ["Worship", "Christmas"] */
  topics?: string[]
  /** Hymnal references — for churches that cross-reference printed books */
  songbookEntries?: SongbookEntry[]
  /** Pre-normalised (lowercase, stripped) title for fast search */
  searchTitle?: string
  /** Pre-normalised lyrics for full-text search across all sections */
  searchLyrics?: string
  /** Import provenance — tracks where the song data originated */
  importSource?: 'propresenter' | 'opensong' | 'openlyrics' | 'ccli' | 'easyworship' | 'manual'
  importedAt?: string
}

// ─── Service / Setlist Item ──────────────────────────────────────────────────

export interface ServiceItem {
  id: string
  /** Content-level type (what it IS) */
  type: ItemKind
  /** Rendering-level type (how it displays) — defaults to 'text' */
  mediaType?: MediaType
  title: string
  /** Primary author string for quick display */
  author?: string
  /** Structured authors with roles — for CCLI footer generation */
  authors?: SongAuthor[]
  notes?: string
  reference?: string
  sections?: SongSection[]
  activeSection?: string
  slideCount?: number
  /**
   * Playback order as array of section IDs — enables repeating choruses
   * without duplicating data, e.g. ["v1","c1","v2","c1","b1","c1"]
   * (OpenLP: verse_order field)
   */
  verseOrder?: string[]
  /**
   * Per-item theme override.
   * null = explicitly "use global theme" (OpenLP: theme_overwritten = true, theme = null)
   * undefined = not overridden (inherits from service or global)
   * string = specific theme id
   */
  themeId?: string | null
  themeOverridden?: boolean
  /**
   * CCLI song number — lives on the item (not just the service) so each
   * song can auto-generate its own copyright footer.
   */
  ccliNumber?: string
  /** Full copyright string for this item's footer display */
  copyright?: string
  /**
   * Auto-advance behaviour for announcements, countdowns, loops.
   * (OpenLP: auto_play_slides_once / auto_play_slides_loop)
   */
  autoPlay?: 'once' | 'loop' | false
  /** Seconds between auto-advance steps */
  slideInterval?: number
  /** Optional background audio — plays while slides are displayed */
  backgroundAudioUrl?: string
}

// ─── Sermon Slides ───────────────────────────────────────────────────────────

export interface SermonSlide {
  id: string
  layout: 'title' | 'scripture' | 'title-body' | 'bullets' | 'blank'
  title?: string
  subtitle?: string
  reference?: string
  body?: string
  bullets?: string[]
  duration?: number
}

// ─── Announcements ───────────────────────────────────────────────────────────

export interface AnnouncementSlide {
  id: string
  layout: 'title' | 'title-body'
  title: string
  subtitle?: string
  body?: string
  /** Seconds to display before auto-advancing */
  duration: number
}

// ─── Media Library ───────────────────────────────────────────────────────────

export interface MediaItem {
  id: string
  kind: 'image' | 'video'
  label: string
  tone: MediaTone
  loop?: boolean
}

// ─── Bible / Scripture ───────────────────────────────────────────────────────

export interface BibleBooks {
  OT: string[]
  NT: string[]
}

export interface Scripture {
  book: string
  chapter: number
  verseStart: number
  verseEnd: number
  translation: string
  text: string
}

// ─── Top-level Data Bundle ───────────────────────────────────────────────────

export interface CDIData {
  setlistName: string
  ccli: string
  projectorStatus: string
  version: string
  setlist: ServiceItem[]
  songLibrary: SongLibraryItem[]
  scripture: Scripture
  sermonSlides: SermonSlide[]
  announcements: AnnouncementSlide[]
  media: MediaItem[]
  bible: BibleBooks
}

// ─── Audience Output Payload ─────────────────────────────────────────────────

export interface AudPayload {
  text?: string
  ref?: string
  title?: string
  subtitle?: string
  body?: string
  items?: string[]
  footerText?: string
}

// ─── Command Palette ─────────────────────────────────────────────────────────

export interface CmdResult {
  group: string
  icon: string
  title: string
  sub: string
  kbd: string
}
