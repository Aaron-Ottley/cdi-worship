# CDI Worship — Keyboard Shortcut Map
**Project:** CDI Worship · Champion Dynamics International Ministries
**Date:** April 2026

> **Design principle:** Every action a live-service operator needs during a Sunday service must have a keyboard shortcut. A mouse should never be required once the service begins. This is not optional — it is a fundamental UX constraint for CDI Worship.

---

## Design Rules

1. **Single-key shortcuts for live actions** — the most common live-service actions (next, back, blank) must be reachable with one key, no modifier
2. **Modifier keys for destructive or rare actions** — `Ctrl` / `Cmd` + key for actions that could interrupt the service (quit, close window, clear library)
3. **Number keys 1–9 for section jumps** — muscle memory for worship operators; consistent across all songs
4. **Emergency keys are always active** — Escape, B (black), and L (logo) work even when focus is in a search input or modal
5. **No conflicts with browser defaults** — `Ctrl+R` (reload), `Ctrl+W` (close tab), `F5` are reserved by Electron; avoid these for app shortcuts
6. **Context-aware** — shortcuts that could cause accidental action during setlist building (like `Space` = advance) are only active in **Live Mode**
7. **Printable** — this document doubles as the operator training reference card

---

## Shortcut Groups

---

### 1. Global — Always Active

These shortcuts fire regardless of which panel is focused, whether live mode is on, and even when a text input has focus.

| Key | Action | Notes |
|-----|--------|-------|
| `Escape` | **Blank screen** | Audience display goes dark. Background stays. Fastest emergency action. |
| `B` | **Black screen** | Identical to Escape — two ways to reach the same state. |
| `L` | **Logo hold** | CDI logo appears on Audience display. Background stays. |
| `Shift + L` | **Release logo hold** | Returns to last active content. |
| `F1` or `?` | **Keyboard shortcut overlay** | Shows this reference card as an overlay panel. Dismiss with `Escape`. |
| `Ctrl + S` (Win) / `Cmd + S` (Mac) | **Save current setlist** | Persists setlist to Dexie. Shows save confirmation toast. |
| `Ctrl + Q` (Win) / `Cmd + Q` (Mac) | **Quit app** | Graceful quit — saves window positions first. |

---

### 2. Live Navigation — Active in Live Mode

Live Mode is activated by the "Go Live" toggle in the setlist builder. When Live Mode is on, these shortcuts are active. When typing in a song search or text field, `Space` / `→` / `←` do NOT fire (text field focus blocks them).

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `Space` | **Next section / next item** | Live Mode | Most common action during worship. Advances through song sections; at last section, advances to next setlist item. |
| `→` (Right Arrow) | **Next section / next item** | Live Mode | Identical to Space — two ways to advance. |
| `←` (Left Arrow) | **Previous section / previous item** | Live Mode | Goes back one section; at first section, goes to previous setlist item (last section). |
| `↓` (Down Arrow) | **Next setlist item** | Live Mode | Skips to the start of the next item regardless of current section position. |
| `↑` (Up Arrow) | **Previous setlist item** | Live Mode | Skips to the start of the previous item. |
| `Enter` | **Activate selected setlist item** | Live Mode | Activates the item highlighted in the setlist queue (use ↑↓ to navigate the list first). |
| `Page Down` | **Next setlist item** | Live Mode | Alternative to ↓ for operators who prefer Page keys. |
| `Page Up` | **Previous setlist item** | Live Mode | Alternative to ↑. |
| `Home` | **First section of current item** | Live Mode | Jumps back to section 1 of the active song without changing item. |
| `End` | **Last section of current item** | Live Mode | Jumps to the final section of the active song. |

---

### 3. Song Section Navigation — Active During Live Song

When the active setlist item is a song, these keys jump directly to a specific section by its position in the performance order (as defined by `verseOrder`).

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `1` | **Jump to section 1** | Active song is live | First section in the verse order (usually Verse 1). |
| `2` | **Jump to section 2** | Active song is live | Second section (usually Chorus 1). |
| `3` | **Jump to section 3** | Active song is live | |
| `4` | **Jump to section 4** | Active song is live | |
| `5` | **Jump to section 5** | Active song is live | |
| `6` | **Jump to section 6** | Active song is live | |
| `7` | **Jump to section 7** | Active song is live | |
| `8` | **Jump to section 8** | Active song is live | |
| `9` | **Jump to section 9** | Active song is live | For songs with 9+ sections — uncommon but supported. |

> **Visual cue:** The active section button in the operator's Section Grid is highlighted with `--color-flame` (#F97316). Section buttons show their number (1–9) in the top-left corner so this shortcut map is self-evident.

---

### 4. Scripture Actions

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `Ctrl + B` (Win) / `Cmd + B` (Mac) | **Open Scripture Picker** | Any | Opens the Bible lookup panel. Focus goes to Book dropdown. |
| `Enter` | **Go Live with selected verse** | Scripture Picker focused | Pushes selected verse(s) to Audience Window. |
| `Escape` | **Close Scripture Picker** | Scripture Picker open | Returns focus to setlist. Audience display unchanged. |
| `Tab` | **Move through picker fields** | Scripture Picker | Book → Chapter → Verse → Translation → Go Live button. |
| `Shift + Tab` | **Move back through picker fields** | Scripture Picker | Reverse tab order. |

---

### 5. Sermon Slide Navigation — Active During Live Sermon Deck

When the active setlist item is a sermon slide deck, these keys navigate between slides.

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `Space` or `→` | **Next slide** | Active sermon deck is live | Same as song section advance — consistent muscle memory. |
| `←` | **Previous slide** | Active sermon deck is live | |
| `Page Down` | **Next slide** | Active sermon deck is live | |
| `Page Up` | **Previous slide** | Active sermon deck is live | |
| `1`–`9` | **Jump to slide by number** | Active sermon deck is live | Direct access to slide 1–9 in the deck. |

---

### 6. Announcement Controls

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `A` | **Start announcement rotation** | Pre-service / any | Activates the default announcement set and begins auto-advance. |
| `Shift + A` | **Stop announcement rotation** | Announcements running | Stops auto-advance. Audience freezes on the current announcement slide. |
| `Space` or `→` | **Manually advance announcement** | Announcements running | Skips auto-advance timer and moves to next slide immediately. |
| `←` | **Previous announcement slide** | Announcements running | Goes back one slide. |

---

### 7. Media & Background Controls

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `M` | **Open Media Browser** | Operator Mode | Opens the media library panel. Does not affect Audience display. |
| `Ctrl + M` (Win) / `Cmd + M` (Mac) | **Toggle background off/on** | Live Mode | Temporarily removes the background media (shows solid dark colour). Useful if a video is distracting during a sensitive moment. |

---

### 8. Display & Window Controls

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `F11` | **Toggle Audience Window fullscreen** | Any | Toggle fullscreen on the Audience Window. Useful if it accidentally exits fullscreen. |
| `Ctrl + Shift + C` (Win) / `Cmd + Shift + C` (Mac) | **Open/close Confidence Monitor** | Any | Spawns or closes the Confidence Monitor window. |
| `Ctrl + Shift + D` (Win) / `Cmd + Shift + D` (Mac) | **Open Display Settings** | Any | Quick-open the display assignment settings panel. |

---

### 9. Setlist Builder — Active in Builder Mode (Pre-Service)

These shortcuts work when building the setlist, before going live.

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `Ctrl + N` (Win) / `Cmd + N` (Mac) | **New setlist** | Builder Mode | Prompts to save current setlist if unsaved, then creates blank setlist. |
| `Ctrl + O` (Win) / `Cmd + O` (Mac) | **Open setlist** | Builder Mode | Opens saved setlist browser. |
| `Ctrl + S` (Win) / `Cmd + S` (Mac) | **Save setlist** | Any | Saves to Dexie. |
| `Delete` or `Backspace` | **Remove selected setlist item** | Builder Mode, item selected | Prompts confirmation before removing. |
| `Ctrl + D` (Win) / `Cmd + D` (Mac) | **Duplicate selected item** | Builder Mode, item selected | Adds a copy of the item below the current position. |
| `Alt + ↑` | **Move item up** | Builder Mode, item selected | Reorders without drag-and-drop — accessible alternative. |
| `Alt + ↓` | **Move item down** | Builder Mode, item selected | |
| `Ctrl + Z` (Win) / `Cmd + Z` (Mac) | **Undo last setlist change** | Builder Mode | Undoes the last add/remove/reorder action. |

---

### 10. Song Library — Active in Song Library Panel

| Key | Action | Context | Notes |
|-----|--------|---------|-------|
| `Ctrl + N` (Win) / `Cmd + N` (Mac) | **New song** | Song Library panel | Opens blank song editor. |
| `Ctrl + F` (Win) / `Cmd + F` (Mac) | **Focus search** | Song Library panel | Moves focus to the search input. |
| `↑` / `↓` | **Navigate song list** | Song Library panel, list focused | Move through search results. |
| `Enter` | **Open selected song** | Song Library panel, song highlighted | Opens Song Detail view. |
| `Ctrl + Enter` | **Add selected song to setlist** | Song Library panel, song highlighted | Appends song to the current setlist without opening detail. |
| `E` | **Edit selected song** | Song Library panel, song highlighted | Opens song editor. |
| `Delete` | **Delete selected song** | Song Library panel, song highlighted | Prompts confirmation. Non-recoverable. |

---

### 11. Emergency Actions — Always Active, Highest Priority

These shortcuts fire even if a modal is open, a text input is focused, or the app thinks it is busy.

| Key | Action | Notes |
|-----|--------|-------|
| `Escape` | **Blank screen** | Immediate. No confirmation. Background stays. |
| `B` | **Black screen** | Identical to Escape. |
| `L` | **Logo hold** | CDI logo appears. |

> These three keys are the most important shortcuts in the entire app. Train every CDI operator to use them in the first five minutes of any training session. If something goes wrong on screen during a Sunday service, the reflex is: **hit Escape**.

---

## Printable Reference Card

> Print this section and post it next to the operator's monitor.

```
┌─────────────────────────────────────────────────────────────────┐
│  CDI WORSHIP — LIVE SERVICE QUICK KEYS                          │
├──────────────────────┬──────────────────────────────────────────┤
│  EMERGENCY           │  NAVIGATION                              │
│  Escape  → Black     │  Space / →   → Next section / item       │
│  B       → Black     │  ←           → Previous section / item   │
│  L       → Logo      │  ↓           → Next item (skip)          │
│  Shift+L → Release   │  ↑           → Previous item (skip)      │
├──────────────────────┼──────────────────────────────────────────┤
│  SECTION JUMP        │  SCRIPTURE                               │
│  1  → Section 1      │  Ctrl+B → Open Bible Picker              │
│  2  → Section 2      │  Enter  → Go Live with verse             │
│  3  → Section 3      │                                          │
│  4  → Section 4      │  ANNOUNCEMENTS                           │
│  5  → Section 5      │  A        → Start rotation               │
│  ...                 │  Shift+A  → Stop rotation                │
├──────────────────────┼──────────────────────────────────────────┤
│  OTHER               │                                          │
│  ?  / F1 → Help      │  All shortcuts available at ?            │
│  Ctrl+S  → Save      │                                          │
└──────────────────────┴──────────────────────────────────────────┘
```

---

## Implementation Notes for Developers

### Keyboard event registration

All live navigation shortcuts are registered via a single `useKeyboardNavigation` hook mounted in `src/operator/App.tsx`. The hook:

1. Adds a `keydown` listener to `window`
2. Checks if live mode is active before processing navigation shortcuts
3. Checks if a text input element is currently focused before processing single-key shortcuts (prevents misfires while typing song titles)
4. Emergency keys (`Escape`, `B`, `L`) bypass the focus check — they always fire
5. Calls `event.preventDefault()` on every handled key to prevent browser defaults

```typescript
// Pattern for emergency key bypass
const ALWAYS_ACTIVE_KEYS = new Set(['Escape', 'b', 'B', 'l', 'L']);

window.addEventListener('keydown', (e) => {
  const isTyping = document.activeElement?.tagName === 'INPUT' ||
                   document.activeElement?.tagName === 'TEXTAREA';

  // Emergency keys fire even when typing
  if (ALWAYS_ACTIVE_KEYS.has(e.key)) {
    e.preventDefault();
    handleEmergencyKey(e.key);
    return;
  }

  // Navigation keys only fire in live mode and when not typing
  if (!isLiveMode || isTyping) return;
  handleNavigationKey(e);
});
```

### Conflict avoidance

Known Electron/browser key conflicts to avoid:
- `Ctrl+R` / `Cmd+R` — triggers renderer reload (reserved by Electron dev tools)
- `Ctrl+W` / `Cmd+W` — closes window (reserved by browser)
- `F5` — triggers reload on Windows
- `F12` — opens DevTools
- `Ctrl+Shift+I` — opens DevTools

None of these are used in CDI Worship shortcut definitions.

---

*CDI Worship · Champion Dynamics International Ministries · April 2026*
