# CDI Worship — File & Folder Structure
**Project:** CDI Worship · Champion Dynamics International Ministries
**Date:** April 2026

> This is the definitive, complete folder structure for the CDI Worship codebase. Every folder and key file is described. This is not a generic Electron/React template — every directory is named and scoped to CDI Worship's specific feature set.

---

## Root Structure

```
cdi-worship/
├── electron/                   # Electron main process — runs in Node.js, not the browser
├── src/                        # React renderer processes — runs in Chromium
├── shared/                     # Types and constants shared between main + renderer
├── resources/                  # Static assets packaged into the Electron installer
├── scripts/                    # Build, release, and utility scripts
├── docs/                       # Operator manual, training materials, dev notes
├── .env                        # Local environment variables (never committed)
├── .env.example                # Template showing required env vars (committed)
├── .gitignore
├── electron-builder.yml        # Electron packager configuration (Windows + Mac targets)
├── package.json
├── tsconfig.json               # Root TypeScript config
├── tailwind.config.ts          # Tailwind consuming CDI design tokens
├── vite.config.ts              # Vite build config (renderer processes)
└── vite.electron.config.ts     # Vite config for electron main process (if using electron-vite)
```

---

## `electron/` — Main Process

```
electron/
├── index.ts                    # Main process entry point — app lifecycle (ready, quit, activate)
├── windows.ts                  # Window factory — createOperatorWindow(), createAudienceWindow(), createConfidenceWindow()
├── ipc-handlers.ts             # All ipcMain.handle() and ipcMain.on() registrations
├── preload.ts                  # contextBridge — exposes window.electron to renderer (send/invoke/on)
├── display-state.ts            # Main process display state — tracks what's currently on screen
├── screen-manager.ts           # Electron screen API — list displays, position windows, persist assignments
├── store.ts                    # electron-store setup — persists window bounds, settings across launches
├── updater.ts                  # electron-updater — auto-update configuration (Phase 7+)
└── menu.ts                     # Native OS menu bar — File, View, Help items
```

### Key file details

**`electron/index.ts`**
App lifecycle only. On `app.ready`: create windows, register IPC handlers, set up auto-updater. On `app.quit`: save window bounds. No business logic here.

**`electron/windows.ts`**
All `BrowserWindow` configurations. Each window type has its own factory function with explicit `webPreferences`, dimensions, and display assignment logic. Window bounds read from `electron-store` on create and saved to store on close.

**`electron/ipc-handlers.ts`**
Every `ipcMain.handle(QueryMain.X)` and `ipcMain.on(ToMain.X)` registration. When a `ToMain.SLIDE_CHANGE` arrives, this file reads the payload, updates `display-state.ts`, and broadcasts `ToDisplay.DISPLAY_UPDATE` to Audience and Confidence windows.

**`electron/preload.ts`**
The security boundary. Only three methods exposed:
- `window.electron.send(channel, data)` — fire-and-forget to main
- `window.electron.invoke(channel, data)` — request/response to main
- `window.electron.on(channel, handler)` — subscribe to main broadcasts

No Node.js APIs exposed to the renderer.

---

## `shared/` — Cross-Process Types

```
shared/
├── ipc.ts                      # ToMain, ToDisplay, QueryMain channel enums
├── types/
│   ├── song.ts                 # Song, SongSection, SongImportResult interfaces
│   ├── setlist.ts              # SetlistItem union type + all variant interfaces
│   ├── scripture.ts            # ScriptureVerse, BibleReference, VerseResult interfaces
│   ├── display.ts              # DisplayState, DisplayStatus, TransitionConfig interfaces
│   ├── media.ts                # MediaAsset, BackgroundState interfaces
│   └── settings.ts             # SettingsData interface + Setting key constants
└── constants.ts                # App-wide constants (DB name, default values, version)
```

### Key file details

**`shared/ipc.ts`**
Single source of truth for all IPC channel names. Both the main process (`electron/ipc-handlers.ts`) and the renderer (`src/operator/hooks/useIPC.ts`) import from here. Prevents string literal typos.

**`shared/types/setlist.ts`**
The `SetlistItem` union type is the most important type in the codebase. Defined here so both the Dexie layer and the React components reference the same definition.

---

## `src/` — Renderer Processes (React)

The `src/` directory contains three separate React applications — one per window. Each has its own entry point. Vite handles them as multiple build targets.

```
src/
├── operator/                   # Operator Window app — light mode, all controls
├── audience/                   # Audience Window app — dark mode, display output
├── confidence/                 # Confidence Monitor app — mirror + operator notes
├── components/                 # Shared UI components (used across operator windows)
├── lib/                        # Business logic, API clients, database queries
├── store/                      # Zustand global state slices
├── styles/                     # Design tokens, global CSS, font declarations
└── assets/                     # Static assets: fonts, CDI brand files, default backgrounds
```

---

## `src/operator/` — Operator Window

```
src/operator/
├── index.html                  # Operator window HTML entry
├── main.tsx                    # React root — mounts <OperatorApp />
├── App.tsx                     # App shell — layout, routing between panels
├── layout/
│   ├── AppShell.tsx            # Three-column layout: sidebar | main | preview
│   ├── Sidebar.tsx             # Left nav: Songs, Scripture, Setlist, Media, Settings tabs
│   ├── PreviewPanel.tsx        # Right column: scaled real-time preview of Audience Window
│   └── StatusBar.tsx           # Bottom bar: active setlist name, display status, CCLI warning
├── features/
│   ├── songs/
│   │   ├── SongList.tsx        # All songs, search input, click to detail
│   │   ├── SongDetail.tsx      # Section buttons for direct live navigation
│   │   ├── SongEditor.tsx      # Create / edit song — fields + section editor
│   │   ├── SectionEditor.tsx   # Section list with type/label/lines + verse order builder
│   │   ├── PasteImport.tsx     # Paste raw lyrics → auto-parse → review before save
│   │   └── SongSearch.tsx      # Reusable search input + result list (used in setlist builder too)
│   ├── scripture/
│   │   ├── ScripturePicker.tsx # Book / chapter / verse picker + translation selector
│   │   ├── VersePreview.tsx    # Shows verse text before going live
│   │   └── CacheStatus.tsx     # Shows cached verse count + online/offline indicator
│   ├── setlist/
│   │   ├── SetlistBuilder.tsx  # Pre-service: build and arrange setlist items
│   │   ├── SetlistQueue.tsx    # Drag-and-drop ordered list of items
│   │   ├── SetlistItem.tsx     # Individual item row in the queue
│   │   ├── LiveNavigator.tsx   # Live-service: active item, section buttons, next preview
│   │   ├── SectionGrid.tsx     # Section buttons for the active song (1–9 keyboard shortcuts)
│   │   └── SetlistManager.tsx  # Save, load, new setlist — file management
│   ├── slides/
│   │   ├── SermonEditor.tsx    # Create / edit sermon deck (slide list + per-slide editor)
│   │   ├── SlideEditor.tsx     # Individual slide: title + body + layout picker
│   │   └── SlidePreview.tsx    # Scaled preview of a single sermon slide
│   ├── announcements/
│   │   ├── AnnouncementEditor.tsx  # Create / edit announcement set
│   │   ├── AnnouncementPlayer.tsx  # Start / pause rotation, duration controls
│   │   └── AnnouncementList.tsx    # All announcement sets
│   ├── media/
│   │   ├── MediaBrowser.tsx    # Grid of imported images and videos
│   │   ├── MediaImport.tsx     # File picker + import flow
│   │   └── MediaThumbnail.tsx  # Single thumbnail tile with name + type
│   └── settings/
│       ├── SettingsScreen.tsx  # Tabbed settings page
│       ├── DisplaySettings.tsx # Display assignment (operator / audience / confidence)
│       ├── CCLISettings.tsx    # CCLI number field + compliance warning
│       ├── BibleSettings.tsx   # Default translation + cache management
│       └── AppearanceSettings.tsx # Default transition, logo path, font size defaults
├── hooks/
│   ├── useKeyboardNavigation.ts  # Global keydown listener for live navigation shortcuts
│   ├── useIPC.ts               # Typed wrappers around window.electron.send/invoke/on
│   └── useDisplaySync.ts       # Sync operator store state to IPC broadcasts
└── utils/
    └── setlist-vocabulary.ts   # CDI-specific label maps (type → display name)
```

---

## `src/audience/` — Audience Window

```
src/audience/
├── index.html                  # Audience window HTML entry
├── main.tsx                    # React root — mounts <AudienceApp />
├── App.tsx                     # Thin wrapper: listens for IPC → renders <DisplayCanvas />
├── components/
│   ├── DisplayCanvas.tsx       # Root display component — full-screen layer stack
│   ├── layers/
│   │   ├── BackgroundSolid.tsx  # CSS background-color layer (always rendered)
│   │   ├── BackgroundVideo.tsx  # <video> layer for video backgrounds
│   │   ├── BackgroundImage.tsx  # <img> layer with optional Ken Burns CSS animation
│   │   └── CCLIChrome.tsx      # CCLI number overlay (bottom-right, songs only)
│   ├── content/
│   │   ├── LyricsDisplay.tsx   # Renders SongSection lines — Oswald 700
│   │   ├── ScriptureDisplay.tsx # Renders verse + reference — Lora italic
│   │   ├── SermonSlideDisplay.tsx  # Renders sermon slide — Montserrat headings
│   │   └── AnnouncementDisplay.tsx # Renders announcement slide
│   ├── states/
│   │   ├── BlankState.tsx      # Empty — background stays, content gone
│   │   └── LogoState.tsx       # CDI logo centred with fade-in
│   └── transitions/
│       └── Transitions.tsx     # AnimatePresence wrapper with fade/slide/cut variants
└── hooks/
    └── useDisplayState.ts      # IPC listener → local state → triggers re-renders
```

---

## `src/confidence/` — Confidence Monitor Window

```
src/confidence/
├── index.html                  # Confidence window HTML entry
├── main.tsx                    # React root — mounts <ConfidenceApp />
├── App.tsx                     # Layout: current (top) + next (bottom) + header bar
├── components/
│   ├── ConfidenceLayout.tsx    # Three-zone layout: header bar / current / next
│   ├── CurrentDisplay.tsx      # Mirror of current audience content (60% height)
│   ├── NextDisplay.tsx         # Next section or item preview (25% height, dimmed)
│   ├── HeaderBar.tsx           # Clock (digital), setlist position ("Song 2 of 6 · Verse 2/4")
│   └── OperatorNotes.tsx       # Notes for current item (from SetlistItem.notes)
└── hooks/
    └── useConfidenceState.ts   # IPC listener → local state
```

---

## `src/components/` — Shared UI Components

```
src/components/
├── ui/
│   ├── Button.tsx              # Primary / secondary / ghost / danger variants
│   ├── Input.tsx               # Text input with label + validation state
│   ├── Select.tsx              # Dropdown select
│   ├── Badge.tsx               # Tag / label chip (for song types, tags)
│   ├── Modal.tsx               # Dialog overlay with backdrop
│   ├── Toast.tsx               # Ephemeral notification (success / warning / error)
│   ├── Tooltip.tsx             # Hover tooltip for keyboard shortcut hints
│   ├── Spinner.tsx             # Loading spinner (used during API calls)
│   └── EmptyState.tsx          # CDI-branded empty state with icon + message + CTA
├── icons/
│   └── index.ts                # Re-exports from Lucide React with CDI size defaults
└── layout/
    ├── Stack.tsx               # Vertical flex container (spacing variants)
    └── Grid.tsx                # CSS Grid layout wrapper
```

---

## `src/lib/` — Business Logic

```
src/lib/
├── db.ts                       # Dexie DB singleton — CDIWorshipDB class, all table definitions
├── bible-api.ts                # API.Bible client — fetchChapter(), searchVerses(), book list
├── scripture-cache.ts          # Cache-first verse service — getVerse(), cacheChapter()
├── parsers/
│   ├── lyrics-import.ts        # Paste-from-text lyrics parser → SongSection[]
│   └── bible-reference.ts      # Parse "John 3:16-18" → { book, chapter, start, end }
└── queries/
    ├── songs.ts                # Dexie queries: getSongs, searchSongs, createSong, updateSong, deleteSong
    ├── setlists.ts             # Dexie queries: getSetlist, createSetlist, updateItem, deleteItem
    ├── scripture.ts            # Dexie queries: getCachedVerse, bulkCacheChapter, clearCache
    ├── slides.ts               # Dexie queries: getSermonDeck, createDeck, updateDeck, deleteDeck
    ├── announcements.ts        # Dexie queries: getAnnouncements, createSet, updateSet, deleteSet
    ├── media.ts                # Dexie queries: getMediaAssets, addAsset, deleteAsset
    └── settings.ts             # Dexie queries: getSetting, setSetting, getAllSettings
```

---

## `src/store/` — Zustand State

```
src/store/
├── index.ts                    # Combined store export — useStore() hook
├── display.ts                  # displaySlice — what's on screen right now
├── setlist.ts                  # setlistSlice — live navigation state + setlist data
├── songs.ts                    # songsSlice — library data + search state
├── scripture.ts                # scriptureSlice — picker state + translation
└── settings.ts                 # settingsSlice — app config loaded from Dexie on startup
```

---

## `src/styles/` — Design System

```
src/styles/
├── tokens.css                  # All CSS custom properties from CHAMPION_DYNAMICS_PROJECT.md
├── global.css                  # HTML/body reset, scrollbar styling, focus outlines
├── fonts.css                   # @font-face declarations for local font files
└── audience.css                # Audience Window specific overrides (cursor: none, overflow hidden)
```

**`src/styles/tokens.css`** — must contain every variable defined in the project spec:
```css
:root {
  /* Exact values from CHAMPION_DYNAMICS_PROJECT.md */
  --color-navy: #1E2470;
  --color-navy-dark: #151A5E;
  --color-flame: #F97316;
  /* ... all tokens ... */
}
```

No hardcoded colour values anywhere else in the codebase. `grep -r "#1E2470" src/` should return only `tokens.css`.

---

## `src/assets/` — Static Assets

```
src/assets/
├── fonts/
│   ├── Oswald/                 # Oswald 600, 700 .woff2 files (downloaded from Google Fonts)
│   ├── Montserrat/             # Montserrat 600, 700
│   ├── DMSans/                 # DM Sans 400, 500
│   ├── Lora/                   # Lora 400 Italic
│   └── JetBrainsMono/          # JetBrains Mono 400 (for code/data in settings)
├── brand/
│   ├── cdi-logo.svg            # Full CDI logo (flame + wordmark)
│   ├── cdi-flame.svg           # Flame icon only
│   └── cdi-wordmark.svg        # Wordmark only (CHAMPION DYNAMICS)
└── backgrounds/
    ├── cdi-default-navy.jpg    # Default navy gradient background (1920×1080)
    ├── cdi-default-dark.jpg    # Dark version for variety
    └── placeholder.jpg         # Placeholder for items with no background assigned
```

**Font loading strategy:** All fonts are downloaded at build time and bundled into the app installer. No Google Fonts CDN calls during a service. The app works 100% offline for all display content.

---

## `resources/` — Electron Packaging Assets

```
resources/
├── icon.icns                   # macOS app icon (CDI flame, 1024×1024)
├── icon.ico                    # Windows app icon (CDI flame, 256×256)
├── icon.png                    # Linux app icon (CDI flame, 512×512)
└── entitlements.mac.plist      # macOS code signing entitlements
```

---

## `scripts/` — Build & Utility

```
scripts/
├── build.sh                    # Production build (both platforms if on Mac)
├── sign-windows.sh             # Windows code signing via signtool
├── release.sh                  # Build + sign + create GitHub release
└── generate-thumbnails.js      # Dev utility: pre-generate thumbnails for existing media
```

---

## `docs/` — Documentation

```
docs/
├── OPERATOR_MANUAL.md          # Step-by-step guide for live service operators
├── TRAINING_GUIDE.md           # 20-minute onboarding walkthrough for new operators
├── KEYBOARD_REFERENCE.md       # Keyboard shortcut card (printable)
├── ADMIN_GUIDE.md              # Song library, template, and settings management
└── DEVELOPMENT.md              # Dev setup, architecture overview, contribution guide
```

---

## `package.json` — Key Scripts

```json
{
  "scripts": {
    "dev":          "electron-vite dev",
    "build":        "electron-vite build",
    "preview":      "electron-vite preview",
    "pack":         "electron-builder --dir",
    "dist":         "electron-builder",
    "dist:win":     "electron-builder --win",
    "dist:mac":     "electron-builder --mac",
    "typecheck":    "tsc --noEmit",
    "lint":         "eslint src electron shared --ext .ts,.tsx"
  }
}
```

---

## `.env.example` — Required Environment Variables

```bash
# API.Bible key — get free key at https://scripture.api.bible
VITE_API_BIBLE_KEY=your_key_here

# App environment
NODE_ENV=development

# Auto-updater feed URL (GitHub releases)
ELECTRON_UPDATER_URL=https://github.com/your-org/cdi-worship/releases
```

---

## File Count Estimate (Phase 0 → Phase 8)

| Directory | Approx Files | Notes |
|-----------|-------------|-------|
| `electron/` | 8 | Stable after Phase 0 |
| `shared/` | 8 | Types grow slowly with features |
| `src/operator/` | ~60 | Grows with each feature phase |
| `src/audience/` | ~15 | Mostly stable after Phase 1 |
| `src/confidence/` | ~8 | Stable after Phase 7 |
| `src/components/` | ~20 | Shared UI library |
| `src/lib/` | ~15 | Business logic + queries |
| `src/store/` | 6 | Fixed number of slices |
| `src/styles/` | 4 | Fixed after Phase 0 |
| `src/assets/` | ~20 | Fonts + brand files |
| **Total** | **~165** | Manageable solo dev codebase |

---

*CDI Worship · Champion Dynamics International Ministries · April 2026*
