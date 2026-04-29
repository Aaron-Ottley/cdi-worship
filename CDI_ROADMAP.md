# CDI Worship — Development Roadmap
**Project:** CDI Worship · Champion Dynamics International Ministries
**Date:** April 2026
**Developer:** Solo dev · part-time evenings and weekends (~10–15 hours/week)

> **Scope reality check:** This is a real church needing a real replacement for an expired licence. Every phase produces something demonstrable. No phase ends with "partially working." The test is always: could CDI run a Sunday service with what's been built so far?

---

## Phase 0 — Setup & Foundation
**Duration:** Week 1–2 (~15–20 hours)
**Goal:** A working Electron + React scaffold with two windows, design system tokens loaded, database connected, IPC plumbed. No features — just the skeleton that every feature will hang on.

### Success Criteria
- Two windows open: Operator (light mode) and Audience (dark, borderless, fullscreen-ready)
- CSS design tokens loaded and verifiable in browser dev tools
- Dexie database initialises without errors
- IPC round-trip works (send from Operator, receive in Audience)
- Hot reload works in both windows simultaneously

### Technical Tasks

1. **Scaffold** with `electron-vite` (the official Electron + Vite template with React support)
   ```bash
   npm create @quick-start/electron cdi-worship -- --template react-ts
   ```

2. **Multi-window setup** — create `electron/windows.ts`
   - `createOperatorWindow()` — loads `src/operator/index.html`
   - `createAudienceWindow()` — loads `src/audience/index.html`, fullscreen, no frame
   - Window bounds persistence via `electron-store`

3. **IPC plumbing** — create `shared/ipc.ts` with all channel enums
   - `electron/preload.ts` — contextBridge exposing `window.electron.send / invoke / on`
   - Main process handlers file `electron/ipc-handlers.ts`

4. **Design system** — create `src/styles/tokens.css`
   - All CSS custom properties from `CHAMPION_DYNAMICS_PROJECT.md` Section 3
   - Tailwind configured to consume these tokens (`tailwind.config.ts`)
   - Google Fonts loaded via local font files (not CDN — no network dependency)

5. **Dexie DB** — create `src/lib/db.ts`
   - All 9 tables defined with correct indexes
   - Version 1 schema migration registered
   - DB singleton exported for use across features

6. **electron-builder config** — `electron-builder.yml`
   - Windows (NSIS installer) + Mac (DMG) targets
   - App icon placeholder (CDI flame icon)
   - `extraMetadata.version` = `0.1.0`

### Definition of Done
```
✅ npm run dev opens two windows simultaneously
✅ Operator window shows light (#FFFFFF) background
✅ Audience window shows dark (#0F1020) background
✅ IPC test: button in Operator sends message, text appears in Audience window
✅ Dexie.open() succeeds, no console errors
✅ CSS tokens visible in dev tools (--color-navy, --color-flame, etc.)
✅ npm run build produces a working installer (no features, just launches)
```

### Risk Flags
- Electron multi-window hot reload can be tricky with Vite — the `electron-vite` template handles this, but budget extra time if using a custom setup
- macOS requires code signing even for local testing on some configs — have an Apple Developer account ready or use `--no-sandbox` flag during dev
- Windows Defender may flag unsigned Electron builds — expect a warning during testing

---

## Phase 1 — Display Engine
**Duration:** Week 3–5 (~25–30 hours)
**Goal:** The Audience Window renders live content sent from the Operator Window. Lyrics display correctly. Transitions work. Blank and logo states work. This is the core visual product.

### Success Criteria
- Operator can push text content to the Audience Window via keyboard
- Lyrics render at readable size with correct font (Oswald 700)
- Scripture renders in Lora italic with reference below
- Fade transition is smooth (no flash, no dropped frames)
- Blank state is instant
- CDI logo appears on logo hold

### Technical Tasks

1. **`DisplayCanvas` component** (`src/audience/components/DisplayCanvas.tsx`)
   - Absolute full-screen div (z-index stack as per architecture doc)
   - Listens to `window.electron.on(ToDisplay.DISPLAY_UPDATE, ...)` 
   - Dispatches to sub-components based on `content.type`

2. **Layer stack** — React components for each layer:
   - `<BackgroundSolid />` — CSS background-color (`#0F1020`)
   - `<BackgroundMedia />` — `<video>` or `<img>` with `object-fit: cover`
   - `<SlideContent />` — renders lyrics, scripture, or slides
   - `<CCLIChrome />` — bottom-right CCLI number (small, muted)

3. **`<LyricsDisplay />`** — renders a `SongSection`'s lines array
   - Oswald 700, `clamp()` font sizing by line count
   - Centred text, text-shadow for readability on bright backgrounds
   - Verse label visible to operator in preview (not on audience display)

4. **`<ScriptureDisplay />`** — renders `ScriptureVerse[]`
   - Lora italic, reference string below verse text
   - Translation label inline: "John 3:16 — NIV"

5. **Transition system** (`src/audience/components/Transitions.tsx`)
   - Install Framer Motion
   - `<AnimatePresence>` wrapping `<SlideContent />`
   - `fade` / `slide` / `cut` variants via transition config

6. **Blank + Logo states**
   - `status: 'blank'` — unmount `<SlideContent />` instantly, background stays
   - `status: 'logo'` — render CDI logo SVG centred, fade in 300ms

7. **Operator mini-preview panel** (`src/operator/components/PreviewPanel.tsx`)
   - 320×180 iframe or canvas showing exactly what Audience Window has
   - Updated via the same IPC events that drive the Audience Window

8. **Dev testing utility** — temporary UI in Operator Window to send test content to Audience (buttons: "Send Test Lyrics", "Send Test Scripture", "Blank", "Logo") — used until the full setlist UI is built

### Definition of Done
```
✅ Operator sends test lyrics → Audience shows Oswald 700 text at readable size
✅ Operator sends test scripture → Lora italic text with reference below
✅ Fade transition completes in 250ms with no visual flash
✅ Escape key → Audience instantly blanks
✅ L key → CDI logo fades in on Audience
✅ Preview panel in Operator matches Audience state exactly
✅ GPU rendering: no dropped frames at 1920×1080 on test hardware
```

### Risk Flags
- **Font rendering on Windows:** Oswald at large sizes can appear thin or aliased on Windows with ClearType disabled. Test on a Windows machine early. Fix: add `-webkit-font-smoothing: antialiased` and ensure the font is loaded locally.
- **Framer Motion + Electron:** Confirm AnimatePresence exit animations complete before the next enter animation starts — this is the most common rendering bug in transitions. Test with `cut` mode to confirm zero-duration works correctly.
- **Preview panel performance:** Don't mirror the Audience Window via screenshot polling — use the same IPC state to render a scaled-down duplicate. The `transform: scale(0.167)` CSS approach is the correct pattern (1920×1080 scaled to 320×180).

---

## Phase 2 — Song Library
**Duration:** Week 6–8 (~25–30 hours)
**Goal:** Full song CRUD. A real song can be added, edited, searched, and displayed. The operator can build a basic setlist with songs and navigate sections. CDI's team can begin entering their song library.

### Success Criteria
- Add a song with sections in the editor
- Search finds any song in the library in under 3 seconds
- Click a song → navigate sections → each section pushes to Audience Window
- Edit and delete work without data corruption
- Paste-to-import parses common lyric formats correctly

### Technical Tasks

1. **Song list view** (`src/operator/features/songs/SongList.tsx`)
   - Shows all songs alphabetically
   - Real-time search input (debounced 150ms)
   - Each row: title, artist, key, tags
   - Click → opens Song Detail

2. **Song detail / preview** (`src/operator/features/songs/SongDetail.tsx`)
   - Shows all sections in order (as per `verseOrder`)
   - Each section is clickable → pushes to Audience Window
   - Keyboard: ←/→ navigate sections; Enter → push to audience

3. **Song editor** (`src/operator/features/songs/SongEditor.tsx`)
   - Fields: Title, Artist, Key, Tempo, Tags, CCLI Number, Notes
   - Section editor: add/remove/reorder sections
   - Section fields: Type (dropdown), Label, Lines (textarea, each line = one display line)
   - Verse order builder: drag section chips to define performance order
   - Paste import: textarea → parse → auto-populate sections

4. **Dexie song queries** (`src/lib/queries/songs.ts`)
   - `getSongs()` — all songs, sorted by title
   - `searchSongs(query)` — title + artist prefix search
   - `getSongById(id)` — with sections eagerly loaded
   - `createSong(data)` — validate + write Song + SongSection rows in transaction
   - `updateSong(id, data)` — update song + replace sections in transaction
   - `deleteSong(id)` — delete song + cascade delete sections

5. **Empty state + onboarding** — if library is empty:
   - "Your worship library is empty" with CDI brand copy
   - "Add Your First Song" CTA button
   - "Import from text" secondary action

6. **Paste import parser** (`src/lib/parsers/lyrics-import.ts`)
   - Detect section headers by regex patterns
   - Split remaining text into lines
   - Build `SongSection[]` array
   - Return parsed result for operator review before saving

### Definition of Done
```
✅ Add a song with 3 sections (v1, chorus, v2) — saves to Dexie
✅ Search "amazing" → finds "Amazing Grace" in <500ms with 50 songs
✅ Click verse 1 → Audience shows first verse text
✅ Right arrow → Audience transitions to chorus
✅ Edit song title → change persists on next launch
✅ Delete song → removed from list, no errors
✅ Paste "Verse 1\nLine 1\nLine 2\n\nChorus\nLine 1" → auto-parses into 2 sections
✅ Library persists across app restarts
```

### Risk Flags
- **Dexie transactions:** Song + SongSection create/update must be atomic — if the app crashes mid-write, the DB must be consistent. Use `db.transaction('rw', [db.songs, db.songSections], ...)`.
- **Section reorder:** When saving an edited song, delete all existing `SongSection` rows for that song and re-insert — simpler and more reliable than diffing.

---

## Phase 3 — Scripture Tool
**Duration:** Week 9–10 (~15–20 hours)
**Goal:** Operator can look up any Bible verse, push it to the Audience Window, and the app handles offline gracefully.

### Success Criteria
- Book/chapter/verse picker works without internet (from cache after first use)
- "John 3:16 — NIV" displays correctly on Audience Window (Lora italic, reference below)
- Translation switch from NIV to KJV works
- Offline mode shows graceful message (not a crash or blank)
- First fetch caches the entire chapter (subsequent verses in same chapter are instant)

### Technical Tasks

1. **Scripture picker UI** (`src/operator/features/scripture/ScripturePicker.tsx`)
   - Book dropdown (grouped by OT / NT)
   - Chapter input (numeric)
   - Verse range inputs (start + optional end)
   - Translation selector (NIV, KJV, ESV, NLT, NKJV)
   - "Go Live" button + keyboard shortcut

2. **API.Bible client** (`src/lib/bible-api.ts`)
   - `getBibleId(translation)` — returns API.Bible ID for translation code
   - `fetchChapter(bibleId, bookId, chapter)` — fetches and returns parsed verse array
   - `getBookList(bibleId)` — cached list of book IDs + names

3. **Scripture cache service** (`src/lib/scripture-cache.ts`)
   - `getVerse(req)` — cache-first lookup, falls back to API
   - `cacheChapter(verses)` — bulk insert to Dexie
   - `isVerseInCache(req)` — quick presence check

4. **API key management**
   - Stored in `.env` as `VITE_API_BIBLE_KEY`
   - Accessed via `import.meta.env.VITE_API_BIBLE_KEY` (Vite injects at build time)
   - Never stored in Dexie or exposed to UI

5. **Offline state handling**
   - Online status tracked via `navigator.onLine` + `window.addEventListener('online'/'offline')`
   - Online indicator in scripture picker header
   - Cached verse count shown ("284 verses cached for offline use")

6. **Add to setlist** — scripture picker includes a "Add to Service" button that creates a `ScriptureSetlistItem` in the current setlist

### Definition of Done
```
✅ Open picker, select John 3:16, NIV → displays on Audience in Lora italic
✅ Close internet connection, open same verse again → serves from cache, no error
✅ Switch translation to KJV → fetches and caches KJV, shows instantly on second request
✅ Select John 3:16-18 → displays all three verses as a block
✅ No internet + verse not in cache → "Scripture unavailable offline" shown in picker
✅ API key is never logged to console or visible in renderer dev tools
```

### Risk Flags
- **API.Bible rate limits:** Free tier allows 5,000 requests/day. Fetching chapters (not individual verses) keeps this well under limit. Log API call count in development mode.
- **Book ID mapping:** API.Bible uses non-standard book IDs (`JHN` for John, `PSA` for Psalms). Build and hard-code the book ID map rather than fetching it at runtime every session.

---

## Phase 4 — Setlist Builder
**Duration:** Week 11–13 (~25–30 hours)
**Goal:** Operator can build a complete order of service before the service, save it, load it on Sunday, and navigate the entire service with keyboard shortcuts. This is the first phase where CDI could theoretically run a full Sunday service.

### Success Criteria
- Build a setlist with songs, scripture, and blank items
- Drag-and-drop reorder works
- Save and reload setlist across app restarts
- Full keyboard navigation during a live service
- Active item and active section are unmistakably highlighted in the operator UI

### Technical Tasks

1. **Setlist builder UI** (`src/operator/features/setlist/SetlistBuilder.tsx`)
   - Left panel: setlist queue (drag-and-drop with `@dnd-kit/core`)
   - Right panel: song library browser + scripture picker quick-add
   - Each setlist item shows: type icon, title, section count (for songs)
   - "Go Live" toggle → enables live navigation mode

2. **Live navigation panel** (`src/operator/features/setlist/LiveNavigator.tsx`)
   - Prominent display of active item title
   - Section grid for the active song (each section as a button + keyboard shortcut)
   - Next item preview card at bottom
   - Keyboard shortcuts displayed inline

3. **Setlist CRUD** (`src/lib/queries/setlists.ts`)
   - `createSetlist(data)` → Setlist + SetlistItem rows in transaction
   - `getSetlist(id)` → with all items eagerly loaded and songs joined
   - `updateSetlistItemOrder(setlistId, newOrder[])` → reorders items
   - `deleteSetlistItem(id)` → removes one item, reorders remaining

4. **Navigation state** (`src/store/setlist.ts` Zustand slice)
   - `activateItem(index)` — push item content to Audience Window via IPC
   - `nextSection()` / `prevSection()` — within a song
   - `nextItem()` / `prevItem()` — advance service
   - `blank()` / `logo()` — override states

5. **Keyboard event handler** (`src/operator/hooks/useKeyboardNavigation.ts`)
   - Global `keydown` listener when live mode is active
   - Map: Space / → = nextSection, ← = prevSection, ↓ = nextItem, ↑ = prevItem
   - Escape / B = blank, L = logo, Enter = activate selected item
   - 1–9 = jump to section by number
   - Keyboard shortcuts don't fire when a text input is focused

6. **CDI vocabulary** in all UI labels:
   - "Worship Set" not "Songs Group"
   - "Scripture Reading" not "Bible Item"
   - "Sermon Slides" not "Slides"
   - "Pre-Service" not "Announcements Block"
   - "Altar Call" as a named blank/logo state

### Definition of Done
```
✅ Build a 6-item setlist: announcements, 3 songs, scripture, blank
✅ Drag song 3 to position 2 → order updates, saves correctly
✅ Go Live → operator panel shows active item and section buttons
✅ Press Space → Audience advances to next section / item
✅ Press Escape → Audience blanks
✅ Press 2 → Audience jumps to section 2 of current song
✅ Close app, reopen → setlist loads exactly as saved
✅ Active section button is visually unmistakable (flame orange highlight, large)
```

### Risk Flags
- **@dnd-kit in Electron:** Drag-and-drop libraries occasionally misbehave in Electron's sandboxed environment. Test drag-and-drop early in Phase 4. Alternative if needed: up/down arrow buttons for reorder.
- **Keyboard shortcuts vs browser defaults:** Some key combinations (`Space`, `←`, `→`) have browser defaults (scroll, back). Override these with `event.preventDefault()` when live navigation is active. Don't prevent them globally or the app becomes unusable when typing.

---

## Phase 5 — Sermon Slides & Announcements
**Duration:** Week 14–16 (~20–25 hours)
**Goal:** Pastor can create sermon slides before the service. Announcements auto-rotate before the service starts.

### Success Criteria
- Create a 5-slide sermon deck with text content
- Add a deck to the setlist — navigate slides with ← → during service
- Announcement rotation starts automatically and loops
- Announcement auto-advances every N seconds

### Technical Tasks

1. **Sermon slide editor** (`src/operator/features/slides/SermonEditor.tsx`)
   - Slide list (add/remove/reorder)
   - Per-slide: Title field, Body text, optional scripture reference
   - Layout picker: title-only / title-body / scripture / list
   - Live preview panel (scaled audience display)

2. **Sermon display component** (`src/audience/components/SermonSlideDisplay.tsx`)
   - Title in Montserrat 700, body in DM Sans
   - Scripture reference in Lora italic if present
   - CDI navy background or custom background media

3. **Announcement editor** (`src/operator/features/announcements/AnnouncementEditor.tsx`)
   - Announcement name, slide list (text + optional image background)
   - Auto-advance duration setting (per-slide or global default)
   - Loop count setting (0 = infinite until manually stopped)

4. **Announcement rotation engine** (`src/operator/features/announcements/AnnouncementPlayer.tsx`)
   - `setInterval`-based auto-advance
   - Pause/resume controls for operator
   - Sends SLIDE_CHANGE IPC event on each advance
   - Stops when operator activates a different setlist item

5. **Pre-service mode**
   - Announcements auto-start when app opens (if a default announcement set is configured)
   - Operator can override by clicking any setlist item

### Definition of Done
```
✅ Create 5-slide sermon deck → saves to Dexie
✅ Add deck to setlist → navigate slides with ← → during live service
✅ Create announcement set → saves
✅ Start announcement rotation → Audience advances every 8 seconds automatically
✅ Pause/resume announcement rotation with keyboard shortcut
✅ Click any setlist item → immediately overrides announcement rotation
```

### Risk Flags
- **Announcement timer accuracy:** `setInterval` can drift. For short-duration announcements (< 5s), drift is imperceptible. For longer intervals (30s+), consider `performance.now()` based timing. For a church announcement, 1–2s drift is acceptable.

---

## Phase 6 — Media Library & Templates
**Duration:** Week 17–19 (~20–25 hours)
**Goal:** Backgrounds for everything. CDI's visual identity fully realised on screen. Operator can assign a background image or video to any setlist item.

### Success Criteria
- Import background images from local filesystem
- Assign a background to a song → it appears behind lyrics on Audience Window
- CDI default template (navy/flame) is available out of the box
- Video loop plays behind lyrics without audio

### Technical Tasks

1. **Media library browser** (`src/operator/features/media/MediaBrowser.tsx`)
   - Grid of thumbnail images
   - "Add Media" opens native file picker (images: JPG, PNG, WebP; video: MP4, WebM)
   - Thumbnail generation for imported images (canvas snapshot)
   - Video thumbnail generation (first frame via canvas)

2. **Background assignment UI**
   - Right-click any setlist item → "Set Background"
   - Drag a media asset from the browser to a setlist item
   - Per-item background overrides stored in `SetlistItem.backgroundMediaId`

3. **CDI default template**
   - Navy gradient background (`linear-gradient(135deg, #151A5E, #1E2470)`)
   - Flame accent at bottom-right (SVG)
   - Baked in as a CSS class — no media file required
   - Applied by default to any item with no explicit background

4. **Background display** (in `DisplayCanvas`)
   - `BackgroundMedia` layer handles both image and video
   - Image: `object-fit: cover`, `object-position: center`
   - Video: `<video autoPlay loop muted playsInline>`, preloaded when item is queued
   - Ken Burns effect on still images (slow pan/zoom via CSS animation) — optional setting

5. **Template builder (basic)**
   - Select background colour / gradient
   - Select text colour override
   - Select font size override (small / medium / large)
   - Save as named template

### Definition of Done
```
✅ Import 3 images from filesystem → appear in media browser with thumbnails
✅ Assign image to "Oceans" song → behind lyrics on Audience display
✅ Import MP4 loop → plays behind lyrics, muted, no gap at loop point
✅ New song with no background → shows CDI default navy template
✅ Template saved → available in all future setlists
```

### Risk Flags
- **Video preloading in Electron:** `<video preload="auto">` works differently across Chromium versions. Test loop point (the 1-frame gap at loop) on actual hardware — some videos have a visible flash. Solution: use two `<video>` elements and crossfade at loop point if needed.
- **Large media files:** Don't copy media files into the app's data directory — just store the absolute path reference. If the operator moves a file, show a "Media missing" warning in the library browser.

---

## Phase 7 — Settings, CCLI & Polish
**Duration:** Week 20–22 (~20–25 hours)
**Goal:** App is production-ready. CCLI compliance. Confidence monitor fully functional. Keyboard shortcut reference panel. Performance optimised.

### Technical Tasks

1. **Settings screen** (`src/operator/features/settings/SettingsScreen.tsx`)
   - CCLI number field (required for streaming compliance)
   - CCLI warning banner if blank (non-blocking but prominent)
   - Default translation picker
   - Display assignment (operator / audience / confidence display dropdowns)
   - Default transition picker
   - Logo path picker

2. **CCLI display** on Audience Window
   - Small `CCLI #XXXXXXXX` text bottom-right, only during songs
   - Font: DM Sans 400, `--color-text-muted-dark`
   - Visible in OBS capture (required for streaming CCLI compliance)

3. **Confidence Monitor** (`src/confidence/` window)
   - Full design: current slide (top 60%), next section (bottom 25%), clock + position (top bar)
   - Receives same IPC events as Audience Window
   - Operator notes for current item shown if present
   - Opens from Settings → Display → "Open Confidence Monitor"

4. **Performance pass**
   - Profile React rendering in Audience Window: ensure no unnecessary re-renders
   - Measure IPC round-trip latency: log timestamps in development mode
   - Dexie query profiling: ensure song search < 100ms with 150 songs
   - Startup time measurement: target < 5 seconds from launch to ready

5. **Keyboard shortcut reference panel**
   - Accessible via `?` key or `F1`
   - Overlay showing all shortcuts grouped by context
   - Printable version (PDF export) for operator training

6. **Operator training mode**
   - `?` key overlay hints on first launch (dismissible)
   - Tooltip on each keyboard shortcut button in the live panel

### Definition of Done
```
✅ CCLI number set in Settings → appears bottom-right of Audience during songs
✅ CCLI number blank → orange warning banner in operator header
✅ Confidence Monitor opens on third screen, shows current + next content
✅ Clock in Confidence Monitor updates every second
✅ Startup time < 5 seconds on target hardware
✅ IPC round-trip < 50ms (measured in dev mode)
✅ Keyboard shortcut overlay opens with ? key, dismisses with Escape
```

---

## Phase 8 — Testing, QA & Launch
**Duration:** Week 23–25 (~20–25 hours)
**Goal:** App is tested, signed, installable, and CDI runs a complete Sunday service on it.

### Technical Tasks

1. **Cross-platform testing**
   - Windows: run full service simulation on a Windows 10/11 machine
   - Mac: run full service simulation on macOS 13+
   - Test on the actual hardware CDI uses in the sanctuary

2. **Multi-display hardware testing**
   - Connect 2+ physical monitors
   - Verify Audience Window positions correctly to projector
   - Test display arrangement on Windows (extend desktop) and Mac

3. **OBS capture testing**
   - Open OBS → Window Capture → `CDI Worship — Display`
   - Verify clean 1920×1080 capture with no UI chrome
   - Test with active video background and lyrics simultaneously
   - Verify CCLI number is visible in captured output

4. **Edge case testing**
   - No internet connection: launch app, open scripture picker, attempt lookup
   - No secondary display: launch with one monitor only, no crash
   - Empty library: all empty states show and don't crash
   - Very long song (10+ sections): navigation works without overflow
   - Very long lyric lines: text doesn't overflow display bounds

5. **Build and signing**
   - `electron-builder` produces Windows NSIS installer + Mac DMG
   - Mac: code-signed with Apple Developer certificate (required for macOS Gatekeeper)
   - Windows: code-signed with Windows Authenticode certificate (~$200–$400/yr) — **cost flag**
   - Test installer on a clean machine (not the dev machine)

6. **CDI internal launch**
   - Walk through with CDI's team (operator + worship leader + pastor)
   - Enter CDI's full song library (50–150 songs)
   - Run one complete mock service
   - Run first real Sunday service

7. **Bug fix sprint**
   - All issues found during mock service addressed
   - Focus on live-service critical bugs only (content issues, display issues, crashes)
   - Non-critical issues logged for v1.1

### Definition of Done
```
✅ Full Sunday service simulation runs without crashes (60+ minutes)
✅ OBS captures clean Audience Window output
✅ CCLI number visible in OBS capture
✅ Installer installs cleanly on fresh Windows machine
✅ Installer installs cleanly on fresh Mac
✅ CDI team gives sign-off after mock service walkthrough
✅ First live Sunday service completed successfully
```

### Risk Flags
- **Code signing cost:** Windows EV certificate costs $200–$400/year. Without it, users see a "Windows protected your PC" SmartScreen warning on first install. This is a real concern for CDI's non-technical users. Budget for it.
- **Mac Gatekeeper:** Without an Apple Developer account (free to register; $99/year for distribution), macOS will refuse to open the app with a standard warning. For internal church use, operators can right-click → Open to bypass. For production, a developer account is needed.
- **CDI's existing hardware:** The Song Show Plus machine is likely an older Windows PC. Test the Electron app on older hardware — Electron 37 requires Windows 10 or later.

---

## Timeline Summary

| Phase | Weeks | Hours | Milestone |
|-------|-------|-------|-----------|
| 0 — Foundation | 1–2 | 15–20 | Two windows open, IPC works, DB connected |
| 1 — Display Engine | 3–5 | 25–30 | Content renders on Audience screen |
| 2 — Song Library | 6–8 | 25–30 | Full song CRUD + section navigation |
| 3 — Scripture Tool | 9–10 | 15–20 | Bible verses display + offline cache |
| 4 — Setlist Builder | 11–13 | 25–30 | Full service navigation with keyboard |
| 5 — Slides + Announcements | 14–16 | 20–25 | Sermon slides + pre-service loop |
| 6 — Media + Templates | 17–19 | 20–25 | Backgrounds + CDI template |
| 7 — Settings + Polish | 20–22 | 20–25 | CCLI + confidence monitor + performance |
| 8 — QA + Launch | 23–25 | 20–25 | Ship — first live Sunday service |
| **Total** | **25 weeks** | **~165–210 hours** | **Production v1.0** |

At 10 hours/week: **~17–21 weeks** (~5 months)
At 15 hours/week: **~11–14 weeks** (~3 months)

The 25-week calendar estimate assumes consistent but not intense solo dev pace, accounting for life, work, and re-learning curves.

---

*CDI Worship · Champion Dynamics International Ministries · April 2026*
