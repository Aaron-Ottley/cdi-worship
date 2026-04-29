# CDI Worship — Technical Architecture Blueprint
**Project:** CDI Worship · Champion Dynamics International Ministries
**Date:** April 2026
**Stack:** Electron + React + TypeScript + Zustand + Dexie + API.Bible

> This document is the definitive technical design for CDI Worship. Every decision here is specific to CDI — their hardware, their operators, their service flow, their brand. This is not a generic church presentation app blueprint.

---

## 3.1 Application Architecture

### Process Model

CDI Worship runs as an Electron application with one **Main Process** and up to three **Renderer Processes** (browser windows):

```
Electron Main Process (Node.js)
├── Operator Window      → React app, light mode, all controls, always on screen 1
├── Audience Window      → Clean display renderer, dark mode, 1920×1080, borderless fullscreen on projector
└── Confidence Window    → (optional) mirrors Audience state on screen 3, adds operator notes + clock
```

The Main Process is the single source of truth for display state. It receives commands from the Operator Window and broadcasts display updates to the Audience Window (and Confidence Window). The Operator Window never sends directly to the Audience Window — everything routes through Main.

```
Operator Window  ──IPC──▶  Main Process  ──IPC──▶  Audience Window
                               │
                               └──IPC──▶  Confidence Window
```

### Window Configuration

**Operator Window:**
```typescript
new BrowserWindow({
  width: 1280, height: 800,
  minWidth: 1024, minHeight: 600,
  webPreferences: { preload: 'preload.js', contextIsolation: true, nodeIntegration: false },
  title: 'CDI Worship — Operator',
  backgroundColor: '#FFFFFF',
})
// Position: screen 1 (operator's laptop/monitor)
// Bounds persisted to electron-store on close
```

**Audience Window:**
```typescript
new BrowserWindow({
  x: secondaryDisplay.bounds.x,
  y: secondaryDisplay.bounds.y,
  width: 1920, height: 1080,
  frame: false,             // No title bar or chrome
  alwaysOnTop: true,        // Stays above all other windows
  fullscreen: true,
  backgroundColor: '#0F1020',  // --color-bg-dark
  webPreferences: { preload: 'preload.js', contextIsolation: true, nodeIntegration: false },
  title: 'CDI Worship — Display',
})
// Sent to projector via OS display arrangement
// OBS captures this window by title or region
```

**Confidence Window (Phase 7):**
```typescript
new BrowserWindow({
  x: tertiaryDisplay.bounds.x,
  y: tertiaryDisplay.bounds.y,
  width: 1920, height: 1080,
  frame: false,
  backgroundColor: '#0F1020',
  webPreferences: { preload: 'preload.js', contextIsolation: true, nodeIntegration: false },
  title: 'CDI Worship — Confidence',
})
```

### IPC Communication Strategy

IPC is typed via a shared enum. No string literals in IPC calls — prevents typos and enables IDE autocomplete. Pattern inspired by FreeShow's IPC design (rebuilt for React, not Svelte).

**Channel definitions** (`shared/ipc.ts`):
```typescript
// Commands: Operator → Main (operator sends action)
export enum ToMain {
  SLIDE_CHANGE      = 'SLIDE_CHANGE',       // Activate a slide/section
  SLIDE_BLANK       = 'SLIDE_BLANK',        // Blank the audience screen
  SLIDE_LOGO        = 'SLIDE_LOGO',         // Show CDI logo hold
  SETLIST_LOAD      = 'SETLIST_LOAD',       // Load a setlist into the live queue
  MEDIA_SET         = 'MEDIA_SET',          // Set background media for current item
  SETTINGS_UPDATE   = 'SETTINGS_UPDATE',    // Update app settings
  WINDOW_CONFIDENCE = 'WINDOW_CONFIDENCE',  // Toggle confidence monitor window
  APP_QUIT          = 'APP_QUIT',           // Graceful quit
}

// Broadcasts: Main → Audience/Confidence (display updates)
export enum ToDisplay {
  DISPLAY_UPDATE    = 'DISPLAY_UPDATE',     // Full display state update
  DISPLAY_BLANK     = 'DISPLAY_BLANK',      // Blank state
  DISPLAY_LOGO      = 'DISPLAY_LOGO',       // Logo hold state
  DISPLAY_TRANSITION = 'DISPLAY_TRANSITION', // Transition config for next change
}

// Queries: Operator → Main → response (request/response pattern)
export enum QueryMain {
  SCREENS_LIST      = 'SCREENS_LIST',       // Get available display screens
  SETTINGS_GET      = 'SETTINGS_GET',       // Get current settings
  FILE_OPEN_DIALOG  = 'FILE_OPEN_DIALOG',   // Open native file picker
  FILE_SAVE_DIALOG  = 'FILE_SAVE_DIALOG',   // Save native file picker
}
```

**Main process handler:**
```typescript
// Request/response (Operator queries Main)
ipcMain.handle(QueryMain.SCREENS_LIST, async () => {
  return screen.getAllDisplays();
});

// Fire-and-forget command (Operator tells Main to do something)
ipcMain.on(ToMain.SLIDE_CHANGE, (event, payload: SlideChangePayload) => {
  currentDisplayState = buildDisplayState(payload);
  audienceWindow?.webContents.send(ToDisplay.DISPLAY_UPDATE, currentDisplayState);
  confidenceWindow?.webContents.send(ToDisplay.DISPLAY_UPDATE, currentDisplayState);
});
```

**Operator window preload** (`electron/preload.ts`):
```typescript
contextBridge.exposeInMainWorld('electron', {
  send: (channel: ToMain, data?: unknown) => ipcRenderer.send(channel, data),
  invoke: (channel: QueryMain, data?: unknown) => ipcRenderer.invoke(channel, data),
  on: (channel: ToDisplay, handler: (data: unknown) => void) => {
    ipcRenderer.on(channel, (_, data) => handler(data));
  },
});
```

**Target latency:** < 50ms from Operator keypress to Audience display update. All communication is same-machine IPC (no network) — 50ms is conservative; real-world is 10–20ms.

### Zustand Store Design

Global state split into feature slices. Each slice is independent — no circular imports.

```typescript
// store/display.ts — what's currently on the audience screen
interface DisplaySlice {
  state: 'live' | 'blank' | 'logo' | 'preview';
  currentItem: SetlistItem | null;
  currentSectionIndex: number;
  transitionType: 'fade' | 'slide' | 'cut';
  background: MediaBackground | null;
  ccliNumber: string | null;
}

// store/setlist.ts — the live order of service
interface SetlistSlice {
  items: SetlistItem[];
  activeItemIndex: number;
  activeSectionIndex: number;
  setlistId: string | null;
  isLive: boolean;
}

// store/songs.ts — the song library
interface SongsSlice {
  songs: Song[];
  searchQuery: string;
  searchResults: Song[];
  selectedSong: Song | null;
  isLoading: boolean;
}

// store/scripture.ts — Bible lookups
interface ScriptureSlice {
  translation: string;              // 'NIV' default
  searchQuery: string;
  searchResults: BibleVerse[];
  selectedVerses: BibleVerse[];
  isLoading: boolean;
  isOffline: boolean;
}

// store/settings.ts — app configuration
interface SettingsSlice {
  ccliNumber: string | null;
  defaultTranslation: string;
  operatorDisplayId: number | null;
  audienceDisplayId: number | null;
  confidenceDisplayId: number | null;
  transitionDefault: 'fade' | 'slide' | 'cut';
  logoPath: string | null;
}
```

---

## 3.2 Rendering Engine Design

The Audience Window hosts a React component tree that renders exactly one thing: the current display state pushed from the Main Process via IPC. It has zero operator controls, zero visible UI chrome.

### Layer Architecture

```
┌─────────────────────────────────────────────┐  ← 1920×1080 full-screen div
│  Layer 6: CCLI Overlay (z-index: 60)        │  ← Small text, bottom right, always last
│  ─────────────────────────────────────────  │
│  Layer 5: SlideContent (z-index: 50)        │  ← Lyrics, scripture, or slides (animates in)
│  ─────────────────────────────────────────  │
│  Layer 4: SlideContent OUT (z-index: 40)    │  ← Previous slide content (animates out)
│  ─────────────────────────────────────────  │
│  Layer 3: BackgroundImage (z-index: 30)     │  ← Static image or Ken Burns
│  ─────────────────────────────────────────  │
│  Layer 2: BackgroundVideo (z-index: 20)     │  ← Looping video (muted, autoPlay)
│  ─────────────────────────────────────────  │
│  Layer 1: SolidBackground (z-index: 10)     │  ← CSS background colour (#0F1020)
└─────────────────────────────────────────────┘
```

Background layers stay active during transitions — only the content layer changes. This means a video background keeps playing while lyrics transition from verse to chorus. Background changes use their own transition (crossfade, slower).

### Display State Machine

The `DisplayCanvas` component listens to IPC events and transitions between states:

```typescript
type DisplayStatus = 'blank' | 'logo' | 'live-lyrics' | 'live-scripture' | 'live-slide' | 'live-announcement';

interface DisplayState {
  status: DisplayStatus;
  content: LyricsContent | ScriptureContent | SlideContent | null;
  background: BackgroundState | null;
  transition: TransitionConfig;
  ccli: string | null;
}
```

### Lyric Text Rendering

**Font:** Oswald 700 (Google Fonts, preloaded in app bundle — no network request during service)

**Sizing strategy:** CSS `clamp()` with viewport-relative units. No JavaScript text measurement. Tested at 1920×1080:
```css
.lyric-text {
  font-family: 'Oswald', sans-serif;
  font-weight: 700;
  font-size: clamp(2.5rem, 5vw, 6rem);  /* Scales with display width */
  line-height: 1.2;
  text-align: center;
  color: var(--color-text-on-dark);       /* #F0EDE8 */
  text-shadow: 0 2px 8px rgba(0,0,0,0.6); /* Readability on bright backgrounds */
  padding: 0 8%;                          /* Breathing room from edges */
}
```

For songs with many lines per section, a secondary sizing tier kicks in:
- 1–2 lines: `font-size: 5vw`
- 3–4 lines: `font-size: 4vw`
- 5–6 lines: `font-size: 3.2vw`
- 7+ lines: `font-size: 2.8vw` (rare — warn operator in section editor)

### Scripture Text Rendering

**Font:** Lora Italic 400 (Google Fonts, preloaded)

```css
.scripture-verse {
  font-family: 'Lora', serif;
  font-style: italic;
  font-size: clamp(2rem, 3.5vw, 4.5rem);
  line-height: 1.5;
  text-align: center;
  color: var(--color-text-on-dark);
  padding: 0 10%;
}

.scripture-reference {
  font-family: 'Lora', serif;
  font-style: italic;
  font-size: clamp(1rem, 1.8vw, 2rem);
  color: var(--color-text-muted-dark);    /* #9090B0 */
  margin-top: 1.5rem;
  letter-spacing: 0.05em;
}
```

### Transition System

Uses Framer Motion `AnimatePresence` — chosen over CSS-only because it handles exit animations correctly (the "out" animation completes before the element unmounts).

```typescript
// Transition configs
const TRANSITIONS = {
  fade: { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, duration: 0.25 },
  slide: { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '-100%' }, duration: 0.3 },
  cut:  { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 1 }, duration: 0 },
};
```

**Blank state:** Instantly unmount the content layer. Background stays. The display goes dark with only the background colour visible. No animation on blank — it must be instant (emergency use case).

**Logo hold:** A CDI logo SVG renders in the centre of the screen. Fades in (300ms). Background stays active behind it.

### Video Background

```tsx
<video
  src={background.filePath}
  autoPlay
  loop
  muted
  playsInline
  style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute' }}
/>
```

Video is preloaded when an item with a video background is made active in the setlist (before the operator transitions to it). The `<video>` element is created and `.load()` called while the previous item is still live.

---

## 3.3 Database Schema (Dexie/IndexedDB)

Dexie is a wrapper around IndexedDB that provides TypeScript generics, compound indexing, and a clean async API. All data lives locally — no server required.

```typescript
// lib/db.ts
import Dexie, { Table } from 'dexie';

export class CDIWorshipDB extends Dexie {
  songs!:           Table<Song>;
  songSections!:    Table<SongSection>;
  setlists!:        Table<Setlist>;
  setlistItems!:    Table<SetlistItem>;
  scriptureCache!:  Table<ScriptureVerse>;
  sermonDecks!:     Table<SermonDeck>;
  announcements!:   Table<Announcement>;
  mediaAssets!:     Table<MediaAsset>;
  settings!:        Table<Setting>;

  constructor() {
    super('CDIWorshipDB');
    this.version(1).stores({
      songs:          '++id, title, artist, *tags, ccliNumber, lastUsed',
      songSections:   '++id, songId, order, type',
      setlists:       '++id, title, date, lastModified',
      setlistItems:   '++id, setlistId, order, type, contentId',
      scriptureCache: '++id, [translation+book+chapter+verse]',
      sermonDecks:    '++id, title, date',
      announcements:  '++id, title, isActive',
      mediaAssets:    '++id, name, type, filePath',
      settings:       'key',                             // Primary key is the key string
    });
  }
}
```

### Detailed Table Schemas

```typescript
interface Song {
  id?: number;
  title: string;
  alternateTitle?: string;
  artist?: string;               // Hillsong, Elevation, Bethel, local composer
  key?: string;                  // 'G', 'Ab', 'F#m', etc.
  tempo?: 'slow' | 'medium' | 'fast';
  tags: string[];                // ['praise', 'worship', 'christmas', 'offering']
  ccliNumber?: string;           // For CCLI compliance display
  copyright?: string;
  verseOrder: string;            // 'v1 c1 v2 c2 b1 c1' — readable order string
  notes?: string;                // Operator notes (key changes, instructions)
  lastUsed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface SongSection {
  id?: number;
  songId: number;
  order: number;                 // Position in the verse order (0-indexed)
  type: 'verse' | 'chorus' | 'bridge' | 'pre-chorus' | 'intro' | 'outro' | 'tag' | 'instrumental';
  label: string;                 // Human-readable: 'Verse 1', 'Chorus', 'Bridge', 'Tag'
  shortCode: string;             // For verseOrder string: 'v1', 'c1', 'b1'
  lines: string[];               // Each element is one line of text (not the whole section)
}

interface Setlist {
  id?: number;
  title: string;
  date?: Date;                   // Service date
  notes?: string;
  lastModified: Date;
  createdAt: Date;
}

interface SetlistItem {
  id?: number;
  setlistId: number;
  order: number;                 // Display order (0-indexed; updates on reorder)
  type: 'song' | 'scripture' | 'sermon-slide' | 'announcement' | 'blank' | 'logo';
  contentId?: number;            // FK to songs, sermonDecks, or announcements
  title: string;                 // Display name in the setlist
  notes?: string;                // Per-item operator notes
  themeOverride?: {
    backgroundColor?: string;
    textColor?: string;
    fontSize?: 'small' | 'medium' | 'large';
  };
  backgroundMediaId?: number;    // FK to mediaAssets (optional per-item override)
  duration?: number;             // ms — for timed slides (announcements)
  autoAdvance?: boolean;
}

interface ScriptureVerse {
  id?: number;
  translation: string;           // 'NIV', 'KJV', 'ESV', 'NLT', 'NKJV'
  bookId: string;                // API.Bible book ID
  bookName: string;              // 'John', 'Psalms', etc.
  chapterId: string;             // API.Bible chapter ID
  chapterNumber: number;
  verseId: string;               // API.Bible verse ID
  verseNumber: number;
  text: string;                  // Cleaned verse text (no markup)
  cachedAt: Date;
}

interface SermonDeck {
  id?: number;
  title: string;
  date?: Date;
  notes?: string;
  slides: SermonSlide[];         // Stored as JSON array in the record
  createdAt: Date;
  updatedAt: Date;
}

interface SermonSlide {
  order: number;
  title?: string;
  body: string;                  // Main text content
  scriptureRef?: string;         // Optional inline scripture reference
  layoutType: 'title' | 'title-body' | 'scripture' | 'list' | 'blank';
}

interface Announcement {
  id?: number;
  title: string;
  isActive: boolean;
  slides: AnnouncementSlide[];
  autoAdvanceDuration: number;   // ms per slide
  loopCount?: number;            // How many times to loop (0 = infinite)
  createdAt: Date;
  updatedAt: Date;
}

interface AnnouncementSlide {
  order: number;
  body: string;
  backgroundMediaId?: number;
  layoutType: 'text-only' | 'image-bg' | 'split';
}

interface MediaAsset {
  id?: number;
  name: string;
  type: 'image' | 'video';
  filePath: string;              // Absolute path on local filesystem
  thumbnailPath?: string;        // Generated thumbnail path
  width?: number;
  height?: number;
  durationMs?: number;           // For video
  fileSizeBytes?: number;
  addedAt: Date;
}

interface Setting {
  key: string;                   // Primary key
  value: string | number | boolean | null;
}
// Setting keys: 'ccliNumber', 'defaultTranslation', 'operatorDisplayId',
//               'audienceDisplayId', 'confidenceDisplayId', 'transitionDefault',
//               'logoPath', 'apiBibleKey', 'firstLaunch'
```

---

## 3.4 API.Bible Integration Architecture

### Authentication

API.Bible requires an API key. It is:
- Stored in a `.env` file during development
- Bundled into the Electron app at build time via `electron-builder` environment variable injection
- **Never stored in IndexedDB** — it's an app secret, not user data
- Retrieved in the Main Process and exposed to the renderer via a dedicated IPC channel (never exposed directly in preload)

### API Client Design (`src/lib/bible-api.ts`)

```typescript
const API_BIBLE_BASE = 'https://api.scripture.api.bible/v1';

// CDI-supported translations → API.Bible Bible IDs
const TRANSLATION_IDS: Record<string, string> = {
  'NIV':  'de4e12af7f28f599-01',  // New International Version
  'KJV':  'de4e12af7f28f599-02',  // King James Version
  'ESV':  '9879dbb7cfe39e4d-01',  // English Standard Version
  'NLT':  '65eec8e0b60e656b-01',  // New Living Translation
  'NKJV': '40072c4a5aba4022-01',  // New King James Version
};

interface VerseRequest {
  translation: string;
  book: string;          // Book name ('John', 'Psalms')
  chapter: number;
  startVerse: number;
  endVerse?: number;     // For passage display (John 3:16-18)
}
```

### Request Strategy

1. **Check Dexie cache first** — if verse exists in `scriptureCache` for the requested translation, return immediately (no network call)
2. **If not cached and online** — fetch the full chapter from API.Bible, cache every verse in that chapter
3. **If not cached and offline** — return `null` with `offlineFallback: true` flag; UI shows graceful message

```typescript
async function getVerse(req: VerseRequest): Promise<VerseResult> {
  // 1. Cache check
  const cached = await db.scriptureCache
    .where({ translation: req.translation, bookName: req.book, chapterNumber: req.chapter, verseNumber: req.startVerse })
    .first();
  if (cached) return { verse: cached, fromCache: true };

  // 2. Online check
  if (!navigator.onLine) {
    return { verse: null, fromCache: false, offlineFallback: true };
  }

  // 3. Fetch and cache entire chapter
  const chapter = await fetchChapter(req.translation, req.book, req.chapter);
  await db.scriptureCache.bulkAdd(chapter.verses);  // Cache everything in one write

  const verse = chapter.verses.find(v => v.verseNumber === req.startVerse);
  return { verse: verse ?? null, fromCache: false };
}
```

### Cache Invalidation

Scripture verses don't change — caching is indefinite. A "Clear scripture cache" option in Settings allows the operator to force a fresh fetch (useful if a translation ID changes). No automatic cache expiry.

### Rate Limiting

API.Bible free tier: 5,000 requests/day. By fetching entire chapters at a time (not individual verses), CDI Worship will rarely exceed 50–100 API calls per service, even if all scripture is loaded fresh. The chapter-level cache means any verse revisited within a service is served locally.

### Translation Switching UX

When the operator switches translation in the scripture picker:
1. Immediately check the cache — if available, update the display inline with no delay
2. If not cached, show a loading spinner on the verse card (non-blocking — the rest of the UI stays functional)
3. On success, update and cache
4. On failure (rate limit, network error), show "Translation unavailable — try again" inline. Never crash or block.

---

## 3.5 Multi-Display Architecture

### Screen Detection and Assignment

At startup, the Main Process enumerates all connected displays:

```typescript
import { screen } from 'electron';

const displays = screen.getAllDisplays();
const primaryDisplay = screen.getPrimaryDisplay();
const secondaryDisplays = displays.filter(d => d.id !== primaryDisplay.id);
```

Saved display assignments in settings:
- `operatorDisplayId` → Operator Window lives here (default: primary display)
- `audienceDisplayId` → Audience Window sent here (default: first secondary display found)
- `confidenceDisplayId` → Confidence Window (default: second secondary, if present)

The Settings screen shows all connected displays and lets the operator drag/assign windows. On next launch, windows open to their assigned displays automatically.

### IPC Broadcast Pattern

When the operator triggers a slide change, the flow is:

```
1. Operator presses → key (keyboard shortcut)
2. Operator Window dispatches: ipcRenderer.send(ToMain.SLIDE_CHANGE, payload)
3. Main Process receives, updates currentDisplayState
4. Main Process broadcasts: audienceWindow.webContents.send(ToDisplay.DISPLAY_UPDATE, state)
5. Main Process broadcasts: confidenceWindow?.webContents.send(ToDisplay.DISPLAY_UPDATE, state)
6. Audience Window React tree re-renders (AnimatePresence triggers transition)
7. Confidence Window React tree re-renders (no transition — shows next slide immediately)
```

Steps 4–7 complete in < 50ms on the same machine. Measured bottleneck is step 6 (React reconciliation + Framer Motion), not IPC transport.

### OBS Compatibility

OBS captures the Audience Window using **Window Capture** mode:
- Window title: `CDI Worship — Display` (set exactly in `BrowserWindow` config)
- The window is `alwaysOnTop: true` and `frame: false`, so OBS captures the clean content with no OS chrome
- Resolution: 1920×1080 — matches YouTube Live and Facebook Live stream resolution
- Audio: OBS captures from the sound desk, not the app (CDI's audio is external)

No OBS API integration needed for MVP. A future enhancement (Phase 7+) could automate OBS scene switching via the OBS WebSocket plugin, but this is out of scope for v1.

### Confidence Monitor Design

The Confidence Window shows:
- **Current slide** (same as Audience Window — mirrored) — top 60% of the screen
- **Next section / next item** — bottom 25% (dimmed, smaller text)
- **Clock** (digital, current time) — top right corner
- **Setlist position** — "Song 2 of 6 · Verse 2 of 4" — top left corner
- **Operator notes** for the current item — displayed if notes exist

The Confidence Window receives the same `DISPLAY_UPDATE` IPC event as the Audience Window. It does not need a transition animation — it should show the new state immediately.

---

## 3.6 Song Library Architecture

### Data Model Rationale

OpenLP stores lyrics as a single text block + a `verse_order` string. This is a well-known limitation. CDI Worship uses a normalised structure:

```
Song (1)  →  SongSection[] (many)
```

Each `SongSection` is an independent row in Dexie. The `verseOrder` string on the Song record (`"v1 c1 v2 c2 b1 c1"`) defines the performance order of sections by their `shortCode` reference.

This means:
- Chorus can appear multiple times in the order without duplicating data
- Each section can be navigated to independently during a live service
- The editor can show sections in a drag-and-drop list that directly controls order

### Full-Text Search

Dexie doesn't have built-in full-text search. CDI's approach:

1. **Indexed search on title + artist:** Dexie compound index `[title+artist]` gives fast prefix searches ("amazing gr…" → "Amazing Grace")
2. **Tag search:** `songs.where('tags').anyOf(['praise', 'offering'])` using multi-entry index
3. **Lyrics search:** On-demand. When query is >3 chars and no title match, load all songs and filter in-memory (150 songs = trivial). For 1,000+ songs, upgrade to a proper FTS library (flexsearch).

**Target:** Any song found in < 3 seconds with < 150 songs in the library. Achievable with simple Dexie queries.

### Section Editor Data Flow

```
Song form
├── Title, Artist, Key, Tempo, Tags, CCLI Number
└── Sections panel
    ├── Section list (drag-and-drop reorder)
    │   └── Each section: Type dropdown + Label input + Lines textarea
    └── Verse order builder
        └── Draggable section chips → auto-generates verseOrder string
```

The `verseOrder` field is auto-generated from the section order chips — operators never type it manually.

### Import from Pasted Text

Paste raw lyrics into a textarea. The import parser detects section headers using a regex battery:

```typescript
const SECTION_HEADER_PATTERNS = [
  /^\[?(verse\s*\d*)\]?:?\s*$/i,
  /^\[?(chorus)\]?:?\s*$/i,
  /^\[?(bridge)\]?:?\s*$/i,
  /^\[?(pre-?chorus)\]?:?\s*$/i,
  /^\[?(intro|outro|tag|instrumental)\]?:?\s*$/i,
  /^(v\d+|c\d+|b\d+)\s*$/i,     // Short codes like 'v1', 'c1', 'b2'
];
```

Unrecognised sections default to `type: 'verse'` with a generated label ("Section 1"). Operators can correct in the editor.

---

## 3.7 Setlist / Order of Service Architecture

### Data Model

The `SetlistItem` is a union type:

```typescript
type SetlistItem =
  | SongSetlistItem
  | ScriptureSetlistItem
  | SermonSlideSetlistItem
  | AnnouncementSetlistItem
  | BlankSetlistItem;

interface BaseSetlistItem {
  id: number;
  setlistId: number;
  order: number;
  title: string;
  notes?: string;
  backgroundMediaId?: number;
}

interface SongSetlistItem extends BaseSetlistItem {
  type: 'song';
  songId: number;
  song: Song;                      // Eagerly loaded join
  sections: SongSection[];         // The song's sections in performance order
}

interface ScriptureSetlistItem extends BaseSetlistItem {
  type: 'scripture';
  translation: string;
  reference: string;               // e.g. 'John 3:16' or 'John 3:16-18'
  verses: ScriptureVerse[];        // Resolved from cache or API
}
```

### Live Navigation State Machine

The navigation state is simple and explicit:

```typescript
interface LiveNavState {
  activeItemIndex: number;         // Which item in the setlist is live
  activeSectionIndex: number;      // Which section within that item is live (songs only)
  status: 'live' | 'blank' | 'logo' | 'preview';
}

// State transitions
function nextSection(state: LiveNavState, setlist: SetlistItem[]): LiveNavState {
  const item = setlist[state.activeItemIndex];
  if (item.type === 'song' && state.activeSectionIndex < item.sections.length - 1) {
    return { ...state, activeSectionIndex: state.activeSectionIndex + 1 };
  }
  return nextItem(state, setlist);  // End of sections → advance to next item
}

function prevSection(state: LiveNavState, setlist: SetlistItem[]): LiveNavState {
  if (state.activeSectionIndex > 0) {
    return { ...state, activeSectionIndex: state.activeSectionIndex - 1 };
  }
  return prevItem(state, setlist);  // Start of sections → go back to previous item
}

function nextItem(state: LiveNavState, setlist: SetlistItem[]): LiveNavState {
  const nextIndex = Math.min(state.activeItemIndex + 1, setlist.length - 1);
  return { ...state, activeItemIndex: nextIndex, activeSectionIndex: 0 };
}
```

### Keyboard Mapping (Live Navigation)

| Key | Action |
|-----|--------|
| `→` or `Space` | Next section (or next item if at last section) |
| `←` | Previous section (or previous item if at first section) |
| `↓` | Next item (skip to start of next item) |
| `↑` | Previous item (skip to start of previous item) |
| `Escape` | Blank screen |
| `B` | Black screen (same as Escape) |
| `L` | Logo hold |
| `Enter` | Activate selected item from setlist list |
| `1–9` | Jump to section by number within current song |

### Setlist Builder UI

The setlist builder is the pre-service tool. It uses `@dnd-kit/core` for drag-and-drop reordering.

```
┌─────────────────────────────────────────────────────────────┐
│  SETLIST BUILDER                              [Save] [Load]  │
│─────────────────────────────────────────────────────────────│
│  ┌──────────────────────────────────┐  ┌──────────────────┐ │
│  │ SETLIST QUEUE                    │  │ SONG LIBRARY     │ │
│  │ 1. 📢 Pre-service Announcements  │  │ Search...        │ │
│  │ 2. 🎵 How Great Is Our God       │  │                  │ │
│  │ 3. 🎵 Oceans                     │  │ Amazing Grace    │ │
│  │ 4. 📖 John 3:16 — NIV            │  │ Cornerstone      │ │
│  │ 5. 📋 Sermon: God's Faithfulness │  │ How Great...     │ │
│  │ 6. 🎵 Goodness of God            │  │ [+ Add to Queue] │ │
│  │                                  │  │                  │ │
│  │ [+ Add Scripture]                │  │ SCRIPTURE        │ │
│  │ [+ Add Blank]                    │  │ [Open Picker]    │ │
│  └──────────────────────────────────┘  └──────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

CDI vocabulary is used throughout — "Worship Set", "Scripture Reading", "Sermon Slides", "Altar Call" — not generic "Item 1", "Item 2".

---

## 3.8 Future-Proofing

### Shared Design System Package

The CDI design system (CSS tokens, Tailwind config, base components) will be extracted to a local package (`packages/design-system`) that all future CDI apps can install:

```
packages/
├── design-system/
│   ├── tokens.css          # CSS custom properties
│   ├── tailwind.preset.js  # Tailwind config that consumes the tokens
│   ├── fonts.css           # Google Fonts import declarations
│   └── components/         # Shared React components (Button, Badge, Modal, etc.)
└── types/
    └── cdi-shared.ts       # Shared TypeScript types across CDI apps
```

Future CDI apps (Admin, Giving, Stream, Champion Max) install:
```json
{ "dependencies": { "@cdi/design-system": "workspace:*" } }
```

Monorepo managed with `pnpm workspaces`.

### Supabase Integration Path

CDI Worship v1 is fully offline and requires no Supabase. When cloud sync is needed (v2+):
- Songs and setlists sync to a Supabase Postgres table
- Multiple operator devices (worship leader's laptop + operator's desktop) see the same setlist in real time
- The Dexie database becomes a write-ahead cache — Supabase is the source of truth when online
- Offline mode works exactly as it does today — sync resumes when internet returns

The Dexie schema is designed to be Supabase-compatible: UUID primary keys (rather than auto-increment integers) for `id` fields, `createdAt`/`updatedAt` timestamps, and no local-only fields that can't map to a Postgres column.

---

*CDI Worship · Champion Dynamics International Ministries · April 2026*
