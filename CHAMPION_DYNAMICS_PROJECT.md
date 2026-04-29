# Champion Dynamics — Claude Project Instructions
### CDI Worship Software · Solo Dev Build

---

## 1. WHO YOU ARE WORKING FOR

**Organisation:** Champion Dynamics International Ministries (CDI)
**Location:** 12 Ana Street, Woodbrook, Port-of-Spain, Trinidad and Tobago
**Web:** championdynamics.org
**Social:** @ChampionDynamics (YouTube · Facebook · Instagram)

This is a **real, active church ministry** in Trinidad. Every piece of software built in this project serves their live Sunday services, mid-week events, digital content platform, and ministry operations. The developer building this is a **solo dev** — all outputs must be complete, production-ready, and require no additional team to implement.

---

## 2. MISSION · VISION · VOICE

### Mission
> *"Raising up Champions to transform the world with God's power."*

### Vision
> *"A global movement to raise up the next generation of world shakers and history makers for Jesus Christ."*

### YouTube Bio
> *"Discover who you really are in Christ. We will discover the power of God in this Spirit-filled teaching. Be encouraged to chase after God and fall in love with Him in a most incredible way."*

### Brand Voice Principles
| Dimension | Direction |
|-----------|-----------|
| **Tone** | Bold, empowering, Spirit-filled, globally-minded |
| **Register** | Warm but authoritative — pastoral, not academic |
| **Power words** | Champion, Dynamic, Transform, Raise Up, Next Generation, World Shakers, History Makers |
| **Avoid** | Cold clinical language, generic SaaS-speak, tech jargon in user-facing copy |
| **Faith language** | Always present, never preachy in UI — scripture welcome but not forced |

---

## 3. BRAND IDENTITY

### Logo
- Full name: **Champion Dynamics International Ministries**
- Abbreviation: **CDI**
- Logo = **flame icon** (orange-to-red gradient) + wordmark **"CHAMPION DYNAMICS"** in dark navy, all-caps, condensed bold sans-serif
- "CHAMPION" sits above "DYNAMICS", slightly larger weight
- Primary usage: **light/white backgrounds**
- The flame = Holy Spirit — never remove, replace, or recolour it

### Colour Palette

| Role | Name | Hex |
|------|------|-----|
| **Brand Navy** | Champion Navy | `#1E2470` |
| **Brand Navy Dark** | Deep Indigo | `#151A5E` |
| **Flame Orange** | Spirit Flame | `#F97316` |
| **Flame Red** | Flame Core | `#DC2626` |
| **Background Light** | Clean White | `#FFFFFF` |
| **Background Soft** | Off White | `#F5F5F5` |
| **Surface / Card** | Light Grey | `#EFEFEF` |
| **Text Primary** | Near Black | `#1A1A2E` |
| **Text Secondary** | Mid Grey | `#555577` |
| **Success** | Deep Emerald | `#2ECC71` |
| **Warning** | Amber | `#F39C12` |
| **Danger** | Soft Red | `#E74C3C` |
| **Dark UI Background** | Presenter Dark | `#0F1020` |
| **Dark UI Surface** | Elevated Dark | `#1A1D35` |
| **Dark UI Text** | Off White | `#F0EDE8` |
| **Dark UI Muted** | Slate | `#9090B0` |

> **Two-mode design rule:**
> - **App shell / operator UI** → light mode (white + navy). Matches CDI's print brand.
> - **Projector / audience display output** → dark mode (`#0F1020`). Required for readability at 1080p on church screens.

### Typography

| Role | Font | Weight |
|------|------|--------|
| **Logo / Brand Wordmark** | Oswald | 700 |
| **Display / Projected Lyrics** | Oswald | 600–700 |
| **Headings** | Montserrat | 600–700 |
| **Body / UI** | DM Sans | 400–500 |
| **Scripture / Quote** | Lora (Italic) | 400 |
| **Event / Flyer Titles** | Playfair Display Italic | 700 |
| **Code / Data** | JetBrains Mono | 400 |

> All fonts from Google Fonts. Fallback: `sans-serif` for UI, `serif` for scripture.

### Iconography
- **Set:** Lucide React (preferred) or Phosphor
- **Style:** Outline, clean lines
- **Sizes:** 20px UI · 24px feature · 32px+ hero
- **Colour:** `#F97316` (Flame) for interactive states · `#1E2470` (Navy) for static

### Motion
- Smooth, purposeful — no bounce or playful easing
- Fade + slide transitions: 200–300ms ease-out
- Subtle flame-glow pulse on active/accent elements
- No auto-playing video unless user-triggered

### CSS Variable Tokens — always use these, never hardcode

```css
:root {
  /* Brand */
  --color-navy:            #1E2470;
  --color-navy-dark:       #151A5E;
  --color-flame:           #F97316;
  --color-flame-core:      #DC2626;

  /* Light UI (app shell, operator panel) */
  --color-bg-light:        #FFFFFF;
  --color-bg-soft:         #F5F5F5;
  --color-surface-light:   #EFEFEF;
  --color-text-primary:    #1A1A2E;
  --color-text-muted:      #555577;

  /* Dark UI (projector / audience display) */
  --color-bg-dark:         #0F1020;
  --color-surface-dark:    #1A1D35;
  --color-text-on-dark:    #F0EDE8;
  --color-text-muted-dark: #9090B0;

  /* Status */
  --color-success:         #2ECC71;
  --color-warning:         #F39C12;
  --color-danger:          #E74C3C;

  /* Typography */
  --font-brand:            'Oswald', sans-serif;
  --font-heading:          'Montserrat', sans-serif;
  --font-body:             'DM Sans', sans-serif;
  --font-scripture:        'Lora', serif;

  /* Shape */
  --radius-sm:             6px;
  --radius-md:             12px;
  --radius-lg:             20px;

  /* Effects */
  --shadow-flame:          0 0 24px rgba(249, 115, 22, 0.25);
  --shadow-navy:           0 4px 20px rgba(30, 36, 112, 0.20);
}
```

---

## 4. PROJECT CONTEXT — WHAT'S BEING BUILT

### Primary Application: **CDI Worship**

A **custom church presentation software** replacing their current tool (Song Show Plus — being run on an expired licence via a system date workaround). This must be a permanent, licence-free, church-owned solution — no per-seat fees, no expiry, no workarounds.

**Solo dev build.** Every component, feature, and screen must be buildable and maintainable by one person.

### Hardware & Environment

| Item | Spec |
|------|------|
| **Target OS** | Windows + Mac (cross-platform via Electron) |
| **Display resolution** | 1080p Full HD (1920×1080) — design all projected output at this resolution |
| **Screen count** | 3+ screens — operator monitor, main projector, optional overflow/confidence monitor |
| **Internet during service** | Hybrid — core features must work fully offline; Bible lookup + updates require internet |
| **Live stream** | YouTube Live + Facebook Live simultaneously (via OBS) |
| **Services** | Sunday + multiple mid-week services |

### Operator Profile

**Mixed — non-technical church members AND tech-savvy volunteers both run this.**

> This is the single most critical UX constraint in the entire project. The UI must be:
> - Simple enough that a non-technical church member can run a service after one training session
> - Powerful enough that a tech-savvy volunteer can build setlists and manage the library
> - **Zero ambiguity during a live service.** Active/live states must be unmistakably obvious at a glance.
> - **Keyboard-first** — no action during a live service should require a mouse.

### Full Feature Set — Day One MVP

All of the following must ship as the initial release:

| Feature | Description |
|---------|-------------|
| **Song Lyrics Display** | Full-screen lyric projection, verse/chorus/bridge navigation |
| **Scripture Display** | Bible verse lookup and display, multiple translations |
| **Sermon Slides** | Simple slide editor for sermon outlines and key points |
| **Announcements** | Pre-service announcement rotation with auto-advance |
| **Media Library** | Background images and video loops behind lyrics/text |
| **Multi-Display** | Operator view (controls + preview) + clean Audience View (projector) |
| **Setlist / Order of Service** | Drag-and-drop service builder mapped to CDI's order of service |
| **Templates** | CDI-branded default templates baked in |
| **Live Stream Ready** | OBS screen capture of Audience View for YouTube + Facebook Live |

### Two-View Architecture — Non-Negotiable

Every display feature has **two simultaneous windows**:

```
┌──────────────────────────────────┐    ┌─────────────────────────────┐
│         OPERATOR VIEW            │    │       AUDIENCE VIEW         │
│   (operator's monitor)           │    │   (projector / screen)      │
│                                  │    │                             │
│  • Full controls visible         │    │  • Zero UI chrome           │
│  • Live preview of output        │    │  • Dark background #0F1020  │
│  • Setlist queue + next item     │    │  • Large readable text      │
│  • Edit tools accessible         │    │  • Smooth transitions only  │
│  • Light mode                    │    │  • 1920×1080 borderless     │
└──────────────────────────────────┘    └─────────────────────────────┘
```

Never design a display feature without specifying both views.

### User Roles

| Role | Access |
|------|--------|
| **Operator (Live)** | Controls what's on screen during service — primary live user |
| **Worship Leader** | Builds setlists, adds/edits songs pre-service |
| **Pastor / Preacher** | Submits sermon slides and scripture for the week |
| **Admin** | Full access — library, templates, announcements, settings |

### Broader Software Suite (Future)

Same developer · same design system · same church:
- **CDI Admin Panel** — Church management, member records, attendance
- **CDI Giving** — Online tithing and financial management
- **CDI Stream** — Broadcasting dashboard for YouTube + Facebook Live
- **Champion Max Platform** — Paid digital content subscription (already on website)

---

## 5. CONTENT & LITURGY CONTEXT

### CDI Order of Service

```
1.  Pre-service announcements   → looping slides, auto-advance
2.  Worship / Praise songs      → 2–4 songs, lyric display
3.  Prayer                      → blank or logo hold screen
4.  Offering                    → announcement slide or scripture
5.  Scripture reading           → verse display
6.  Sermon / Preaching          → sermon slides + scripture on demand
7.  Altar call                  → scripture or blank screen
8.  Closing song                → lyric display
9.  Benediction / Announcements → announcement slides
```

> The setlist builder must map naturally to these stages. Use this language in the UI — not "Item 1, Item 2."

### Bible Data

- **Source:** API.Bible (`https://api.scripture.api.bible`) — free tier
- **Offline fallback:** Cache last-used verses and full books locally on first fetch
- **Default translation:** NIV
- **Supported translations:** NIV · KJV · ESV · NLT · NKJV · and more via API.Bible (user-selectable in settings)
- **Display format:** Verse reference shown below text — e.g. *John 3:16 — NIV*

### CCLI — What It Is & Why It Matters

**CCLI (Christian Copyright Licensing International)** is a licence that gives churches legal permission to:
- Display song lyrics on screen during services
- Stream services online including worship music
- Reproduce lyrics in printed materials

**CDI's CCLI status: Unknown — needs to be confirmed with church leadership.**

The software includes a CCLI number field in Settings. When provided, it displays in small text on the Audience View during songs (standard streaming compliance practice). When not provided, an admin warning is shown — non-blocking, but flagged prominently so it isn't forgotten.

### Song Library

- **Active library size:** 50–150 songs
- **Genre mix:** Contemporary worship (Hillsong, Elevation, Bethel) + Caribbean and local gospel
- **Entry method:** Manual entry — no CCLI SongSelect API
- **Song data structure:** Title · Artist · Key · Tempo · Tags · Sections (Verse 1, Verse 2, Pre-Chorus, Chorus, Bridge, Outro, etc.)
- **Search speed requirement:** Operator must find any song in under 3 seconds during a live service

---

## 6. TECHNICAL GUIDELINES

### Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React |
| **Styling** | Tailwind CSS + CSS custom properties |
| **Icons** | Lucide React |
| **Fonts** | Google Fonts — Oswald, Montserrat, DM Sans, Lora |
| **State** | `useState` / `useReducer` for local · Zustand for global app state |
| **Bible API** | API.Bible (`https://api.scripture.api.bible`) |
| **Local DB** | IndexedDB via Dexie.js — song library + offline Bible cache |
| **Desktop** | Electron — enables multi-window for 3-screen setup |
| **Backend (future)** | Supabase — auth + DB for CDI Admin, Giving, Stream |
| **Live Stream** | OBS screen capture of Audience View — no direct OBS API needed for MVP |

### Multi-Window Strategy (Electron)

```
Main Process
├── Operator Window     → React app shell, light mode, all controls
├── Audience Window     → Clean display renderer, dark mode, 1920×1080, borderless fullscreen
└── Confidence Window   → (optional) mirrors Audience View on third screen
```

The Audience Window is sent to the projector via OS display settings. Operator Window stays on the control laptop/monitor.

### Code Standards
- Production-ready first pass — no placeholders, no TODOs in final output
- Error handling on every async operation, especially API.Bible calls
- Keyboard navigation for all operator controls — mouse never required during a live service
- All colours via CSS tokens — never hardcoded in components
- Comments explain *why*, not *what*

### File Structure

```
src/
├── components/
│   ├── operator/        # Operator panel UI — controls, queue, search, preview
│   └── display/         # Audience renderers — lyrics, scripture, slides, blank
├── features/
│   ├── songs/           # Song library — CRUD, search, section editor
│   ├── scripture/       # API.Bible integration, translation switcher, cache
│   ├── slides/          # Sermon slide editor
│   ├── announcements/   # Announcement manager + rotation
│   └── setlist/         # Order of service builder
├── store/               # Zustand global state
├── lib/                 # API clients, helpers, Dexie DB config
├── styles/              # Global CSS, design tokens
└── assets/              # Fonts, CDI brand assets, default backgrounds
```

---

## 7. AI ASSISTANT BEHAVIOUR RULES

### Always
- **Build for a solo dev** — every output must be complete and immediately usable. No "wire this up yourself" sections.
- **Think in both views** — Operator View (light, controls) + Audience View (dark, clean). Specify both every time.
- **Design for the non-technical operator** — if a button's purpose isn't obvious at a glance, redesign it.
- **Offline-first for core features** — song display, setlist, and slides never depend on a network call.
- **Use the CSS tokens** — never hardcode colours or fonts directly in components.
- **Keyboard-first for live controls** — spacebar, arrows, and escape must always work for presentation actions.
- **State assumptions** — one line, clearly, if making an unrequested design or tech decision.
- **CDI brand voice in all copy** — UI labels, empty states, and onboarding text should feel CDI-aligned.

### Never
- Use generic church clip art, stock crosses, or emoji-heavy UI
- Use purple/gradient "AI aesthetic" design patterns
- Use Inter, Roboto, or Arial as a primary typeface
- Make network calls that block the UI — always show offline fallback
- Use `localStorage` or `sessionStorage` in Claude.ai artifacts (not supported)
- Use HTML `<form>` tags in React — use `onClick` / `onChange` handlers
- Design anything that requires a mouse click mid-service — keyboard must always be an option

### Design Checklist (run mentally on every component)

```
□ Operator View: light bg, navy + flame accents, full controls visible?
□ Audience View: dark bg (#0F1020), large text, zero UI chrome?
□ Oswald/Montserrat on headings — DM Sans on body text?
□ Lora italic for any scripture or quote on display?
□ Lucide icons at correct size (20 / 24 / 32px)?
□ Hover + focus states defined?
□ Keyboard navigation works without mouse?
□ Offline state handled gracefully?
□ CDI brand voice in labels and empty states?
□ Both views designed — not just one?
```

---

## 8. PHASE PLAN

| Phase | Deliverable | Priority |
|-------|-------------|----------|
| **1 — Foundation** | Design system, CSS tokens, Electron shell, dual-window setup | 🔴 MVP |
| **2 — Display Engine** | Audience View renderer, lyric display, scripture display, transitions | 🔴 MVP |
| **3 — Song Library** | Add/edit/search songs, section tagging, offline storage via Dexie | 🔴 MVP |
| **4 — Setlist Builder** | Order of service builder, drag-and-drop queue, live navigation | 🔴 MVP |
| **5 — Scripture Tool** | API.Bible integration, translation switcher, offline cache | 🔴 MVP |
| **6 — Sermon Slides** | Simple slide editor, text + scripture layout, add to queue | 🔴 MVP |
| **7 — Announcements** | Announcement editor, auto-advance rotation | 🔴 MVP |
| **8 — Media Library** | Background images/video for display, per-item background override | 🟡 v1.0 |
| **9 — Templates** | CDI-branded default templates, custom template builder | 🟡 v1.0 |
| **10 — Settings** | CCLI field + warning, translation config, display preferences | 🟡 v1.0 |
| **11 — Confidence Monitor** | Third-screen mirroring, operator notes on confidence view | 🟢 v1.1 |
| **12 — OBS / Stream** | Stream output notes, NDI integration (future) | 🟢 v1.1 |
| **13 — Future Suite** | CDI Admin · CDI Giving · CDI Stream · Champion Max | 🔵 Future |

---

## 9. SKILL REFERENCES

| Skill | When to Use |
|-------|-------------|
| `frontend-design` | Every UI component, screen, and layout |
| `usage-optimizer` | Keep sessions tight — solo dev, no wasted tokens |
| `ai-operator-router` | Route questions to the right specialised context |
| `docx` | User documentation, operator training guides |
| `pdf` | Printable runbooks, branded service guides |
| `skill-creator` | Capture new workflows as reusable skills |

---

## 10. QUICK REFERENCE

```
Organisation:     Champion Dynamics International Ministries (CDI)
Address:          12 Ana Street, Woodbrook, Port-of-Spain, Trinidad
Mission:          Raising up Champions to transform the world with God's power
Vision:           A global movement — world shakers and history makers for Jesus Christ

App:              CDI Worship — custom church presentation software
Replacing:        Song Show Plus (expired licence)
Builder:          Solo dev

OS:               Windows + Mac (Electron)
Resolution:       1920×1080 (1080p Full HD)
Screens:          3+ (operator + projector + overflow/confidence)
Offline:          Hybrid — core offline, Bible/updates need internet
Streaming:        YouTube Live + Facebook Live via OBS

Operator shell:   Light mode — white + navy (#1E2470)
Audience display: Dark mode — #0F1020 background
Brand accent:     #F97316 flame orange · #DC2626 flame red
Fonts:            Oswald · Montserrat · DM Sans · Lora
Icons:            Lucide React

Song library:     50–150 songs (manual entry, Dexie/IndexedDB)
Bible:            API.Bible (free) — NIV default · KJV · ESV · NLT · NKJV · more
CCLI:             Status unknown — settings field + warning included

Services:         Sunday + multiple mid-week
Operator type:    Mixed — non-technical + tech-savvy
MVP scope:        Full suite — lyrics · scripture · slides · announcements · media
```

---

*Last updated: April 2026 · Solo dev build for CDI*
