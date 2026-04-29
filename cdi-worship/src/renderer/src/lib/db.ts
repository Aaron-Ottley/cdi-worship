import Dexie, { type Table } from 'dexie'

/**
 * CDI Worship local database (IndexedDB via Dexie).
 * Schema designed in CDI_ARCHITECTURE.md §3.3 — normalised song sections,
 * cached scripture verses, full setlist support.
 */

export interface Song {
  id?: number
  title: string
  alternateTitle?: string
  artist?: string
  songKey?: string
  tempo?: 'slow' | 'medium' | 'fast'
  tags: string[]
  ccliNumber?: string
  copyright?: string
  verseOrder: string
  notes?: string
  lastUsed?: Date
  createdAt: Date
  updatedAt: Date
}

export interface SongSection {
  id?: number
  songId: number
  order: number
  type: 'verse' | 'chorus' | 'bridge' | 'pre-chorus' | 'intro' | 'outro' | 'tag' | 'instrumental'
  label: string
  shortCode: string
  lines: string[]
}

export interface Setlist {
  id?: number
  title: string
  date?: Date
  notes?: string
  lastModified: Date
  createdAt: Date
}

export interface SetlistItem {
  id?: number
  setlistId: number
  order: number
  type: 'song' | 'scripture' | 'sermon-slide' | 'announcement' | 'blank' | 'logo'
  contentId?: number
  title: string
  notes?: string
  themeOverride?: {
    backgroundColor?: string
    textColor?: string
    fontSize?: 'small' | 'medium' | 'large'
  }
  backgroundMediaId?: number
  duration?: number
  autoAdvance?: boolean
}

export interface ScriptureVerse {
  id?: number
  translation: string
  bookId: string
  bookName: string
  chapterId: string
  chapterNumber: number
  verseId: string
  verseNumber: number
  text: string
  cachedAt: Date
}

export interface SermonSlide {
  order: number
  title?: string
  body: string
  scriptureRef?: string
  layoutType: 'title' | 'title-body' | 'scripture' | 'list' | 'blank'
}

export interface SermonDeck {
  id?: number
  title: string
  date?: Date
  notes?: string
  slides: SermonSlide[]
  createdAt: Date
  updatedAt: Date
}

export interface AnnouncementSlide {
  order: number
  body: string
  backgroundMediaId?: number
  layoutType: 'text-only' | 'image-bg' | 'split'
}

export interface Announcement {
  id?: number
  title: string
  isActive: boolean
  slides: AnnouncementSlide[]
  autoAdvanceDuration: number
  loopCount?: number
  createdAt: Date
  updatedAt: Date
}

export interface MediaAsset {
  id?: number
  name: string
  type: 'image' | 'video'
  filePath: string
  thumbnailPath?: string
  width?: number
  height?: number
  durationMs?: number
  fileSizeBytes?: number
  addedAt: Date
}

export interface Setting {
  key: string
  value: string | number | boolean | null
}

class CDIWorshipDB extends Dexie {
  songs!: Table<Song, number>
  songSections!: Table<SongSection, number>
  setlists!: Table<Setlist, number>
  setlistItems!: Table<SetlistItem, number>
  scriptureCache!: Table<ScriptureVerse, number>
  sermonDecks!: Table<SermonDeck, number>
  announcements!: Table<Announcement, number>
  mediaAssets!: Table<MediaAsset, number>
  settings!: Table<Setting, string>

  constructor() {
    super('CDIWorshipDB')

    this.version(1).stores({
      songs: '++id, title, artist, *tags, ccliNumber, lastUsed',
      songSections: '++id, songId, order, type',
      setlists: '++id, title, date, lastModified',
      setlistItems: '++id, setlistId, order, type, contentId',
      scriptureCache: '++id, [translation+bookName+chapterNumber+verseNumber]',
      sermonDecks: '++id, title, date',
      announcements: '++id, title, isActive',
      mediaAssets: '++id, name, type, filePath',
      settings: 'key'
    })
  }
}

export const db = new CDIWorshipDB()
