# CDI Worship — Competitive Analysis
**Project:** CDI Worship · Champion Dynamics International Ministries
**Date:** April 2026

> **Purpose of this document:** Understand the church presentation software market before building. Identify what CDI Worship must do better than every existing tool — specifically for a small-to-mid Caribbean church with mixed-skill operators, a growing streaming presence, and a real need for a permanent licence-free solution.

---

## 1. EasyWorship

### Overview
EasyWorship is a long-standing Windows-only church presentation platform, positioned as the accessible choice for smaller churches that want more power than PowerPoint without the complexity of ProPresenter.

### Core Feature Set
- Song library with section editor (verse/chorus/bridge)
- Scripture display via integrated Bible (multiple translations)
- Sermon slides (PowerPoint-compatible import)
- Media backgrounds (images, video loops)
- Multi-display output (operator + projector)
- CCLI SongSelect direct import
- Live streaming output compatibility
- Theme/template system
- Scripture search and one-click display

### Target Audience
Small to mid-sized evangelical churches, primarily in North America. Non-technical operators are the assumed user.

### Pricing
- Subscription: ~$200–$400/year per licence
- Perpetual licence options available at higher price
- No free tier; 30-day trial only

### Technical Architecture
- Windows desktop application (Win32 + .NET)
- Not cross-platform (Windows only)
- COM-based component integration
- Local SQLite database for song library
- DirectShow/DirectX for media playback

### Strengths
- Genuinely easy to learn — designed for non-technical operators
- CCLI SongSelect integration means song library builds automatically
- Fast song search with preview
- Stable, tested over decades
- Good media playback performance on Windows
- Large help community and documentation

### Weaknesses
- Windows only — no Mac support
- Subscription pricing creates permanent cost and dependency
- UI is dated (mid-2000s Windows aesthetic)
- No meaningful keyboard-first workflow
- Poor streaming-first design (OBS capture is an afterthought)
- Locked to their ecosystem — data export is limited
- No offline Bible cache — requires internet or pre-downloaded content

### What CDI Worship Should Learn
- The simplicity of EasyWorship's song search and one-click-to-display workflow is the right UX target
- Their scripture display (reference shown below verse) is the correct format
- The "Add to Queue" → "Go Live" mental model is clean

### What CDI Worship Should Beat
- Cross-platform (Windows + Mac) from day one
- No subscription cost, ever — church-owned software
- Keyboard-first live operation (EasyWorship requires mouse for most actions)
- Modern UI matching CDI's brand identity
- Better streaming integration by design (OBS-native window positioning)

---

## 2. ProPresenter

### Overview
ProPresenter (by Renewed Vision) is the industry standard for large churches, broadcast ministries, and live events. It is powerful, polished, and expensive.

### Core Feature Set
- Song library with advanced section editor
- Scripture display (30+ translations)
- Sermon slides with rich media support
- Multi-layer output (text, video, graphics simultaneously)
- Stage display / confidence monitor
- NDI output for video switching systems
- Playlist / setlist with drag-and-drop
- Timer overlays and lower thirds
- Integrated CCLI SongSelect
- Remote app for iPad/iPhone operator control
- Built-in video playback with transitions
- Multi-screen advanced output routing
- Live streaming tools

### Target Audience
Large churches (1,000+ attendance), broadcast ministries, conferences, and live events. Primarily North America but globally recognised.

### Pricing
- Subscription: ~$599–$999/year
- No perpetual licence
- Expensive add-ons for advanced features (NDI, Stage Display, etc.)

### Technical Architecture
- macOS-native application (Cocoa/Metal) — best performance on Mac
- Windows version available but historically lagged Mac feature parity
- Metal GPU rendering on Mac — exceptional performance and transitions
- NDI and Syphon output for professional video integration
- SQLite database for content; file-based show format

### Strengths
- Best-in-class output quality — no other tool matches its visual polish
- Multi-layer output (video under text, logo over video, etc.)
- Stage display is exceptional — confidence monitor with notes + next slide
- Remote iPad control works flawlessly
- NDI output enables integration with professional broadcast equipment
- Active development; features match modern church production needs

### Weaknesses
- Very expensive — $999/year is prohibitive for most small churches
- Complexity overwhelms non-technical operators
- Mac-first — Windows version is a second-class citizen
- No offline fallback for Bible content
- Overkill for a church with 1 operator and 1 projector
- Data is locked in ProPresenter format — migration is painful
- Subscription model means permanent cost obligation

### What CDI Worship Should Learn
- ProPresenter's stage display (confidence monitor with notes, next slide, and clock) is the gold standard — CDI should build this properly
- The layer model (background video + text + overlay independently controlled) is correct
- Preview panel showing exactly what the audience sees is non-negotiable
- Their slide transition quality sets the visual bar

### What CDI Worship Should Beat
- Affordable forever — no annual fee
- Genuinely easy for non-technical operators (ProPresenter has a steep learning curve)
- Purpose-built for CDI's specific worship flow — not a general-purpose broadcast tool

---

## 3. MediaShout

### Overview
MediaShout is a Windows-only church presentation platform targeting small-to-mid churches that need more than the basics but can't justify ProPresenter pricing.

### Core Feature Set
- Song library and lyric display
- Scripture (built-in Bible content)
- PowerPoint and video integration
- Cue list / setlist builder
- Multi-display output
- Theme templates
- CCLI display compliance
- Media backgrounds

### Target Audience
Small-to-mid evangelical churches in North America. Budget-conscious buyers who need something between EasyWorship and ProPresenter.

### Pricing
- Subscription: ~$199–$299/year
- One-time perpetual licence available at ~$399+

### Technical Architecture
- Windows desktop application
- Not cross-platform
- DirectX media rendering
- Local database for content

### Strengths
- Lower price point than ProPresenter
- Covers all basic church presentation needs
- Good scripture display with reference formatting
- Template system is flexible

### Weaknesses
- Windows only — no Mac
- UI is significantly dated
- Slower development cycle than competitors
- Keyboard navigation is poor
- Limited streaming integration
- Smaller community and documentation than EasyWorship or ProPresenter

### What CDI Worship Should Learn
- Their cue list model (explicit cue numbers per service item) is worth considering for tightly scripted services
- Template inheritance (global → service → item) is the right override model

### What CDI Worship Should Beat
- Cross-platform
- No licence cost
- Modern keyboard-first UI
- Better live streaming design

---

## 4. OpenLP

### Overview
OpenLP is a free, open-source, cross-platform church presentation tool with a 15+ year history. It is the closest thing CDI Worship has to a direct spiritual predecessor — same problem space, open source, cross-platform.

### Core Feature Set
- Song library (30+ import formats)
- Scripture display (multiple translations via SWORD)
- Sermon notes / custom slides
- Media (images, video, audio backgrounds)
- Multi-display output (operator + projector)
- Theme system with per-item overrides
- Service/setlist builder
- Remote control via web app
- Presentation import (PowerPoint, Impress)
- Alert overlays

### Target Audience
Small-to-mid churches globally. Strong Linux/open-source community. Churches that want zero cost and data ownership.

### Pricing
- Completely free. GPL-2.0 licence.

### Technical Architecture
- Python + PyQt5 desktop application
- Cross-platform (Windows, Mac, Linux)
- SQLite via SQLAlchemy
- Flask REST API for remote control
- HTML/JS display via Qt WebEngine (Reveal.js)
- Alembic for database migrations
- 81% test coverage

### Strengths
- Free forever, data fully owned by the church
- Excellent plugin architecture — truly extensible
- Best test coverage of any church presentation tool
- 30+ song format importers
- Cross-platform including Linux
- Good database design — fast scripture lookups, proper song metadata

### Weaknesses
- PyQt5 UI is dated and feels non-native on modern macOS
- Latency at the Qt WebChannel display bridge adds ~20–50ms per slide change
- No CCLI SongSelect integration in base version
- Song lyrics stored as a single text block (not structured sections)
- Limited stage display / confidence monitor
- No built-in streaming tools (OBS is entirely manual)
- Slower startup than Electron apps

### What CDI Worship Should Learn
- OpenLP's data model for songs and scripture is the best available reference
- The plugin architecture (each content type as a registered module) is the right abstraction
- Their Bible verse indexing strategy (composite index on book/chapter/verse) is optimal
- The ServiceItem model (rich generic setlist item with timing, notes, auto-play) is well-designed

### What CDI Worship Should Beat
- Modern React UI instead of PyQt5 — visually polished, CDI-branded
- Faster display — Electron IPC removes the WebChannel latency
- Structured song sections (verses as objects, not text blobs)
- Better streaming integration by design
- CDI's own order-of-service language baked into the UI

---

## 5. Quelea

### Overview
Quelea is a free, open-source, cross-platform church presentation tool built in Java (JavaFX). Less well-known than OpenLP but used globally by budget-conscious churches.

### Core Feature Set
- Song library with section editor
- Scripture display (YouBible API, local files)
- Sermon notes
- Multi-display output
- Theme templates
- Timer display
- Chord display support
- Mobile/tablet remote control app

### Target Audience
Small churches globally. Java/open-source community. Churches with limited budgets and some technical capacity.

### Pricing
- Completely free. GPL-3.0 licence.

### Technical Architecture
- Java 11+ with JavaFX UI framework
- Cross-platform (Windows, Mac, Linux)
- XML file storage (no database)
- YouBible REST API for scripture
- Custom rendering engine for display output

### Strengths
- Free, cross-platform, data fully owned
- Clean song section editor
- Chord display support (useful for worship leaders)
- Mobile remote control works reasonably well
- Scripture via web API (YouBible) — similar approach to CDI's API.Bible plan

### Weaknesses
- Java runtime requirement — extra install step, larger footprint
- JavaFX UI looks and feels dated
- XML file storage scales poorly
- No active development momentum compared to OpenLP or FreeShow
- Limited community and documentation
- No streaming integration
- Performance noticeably slower than Electron or native apps on large song libraries

### What CDI Worship Should Learn
- Chord display within the operator view (not projected) is a useful feature for worship leaders building setlists
- YouBible API integration pattern (online lookup + local cache) mirrors CDI's API.Bible approach
- Their mobile remote control concept is worth a future phase

### What CDI Worship Should Beat
- Everything. Quelea is an also-ran. CDI Worship should be superior on every dimension.

---

## 6. Song Show Plus (What CDI Currently Uses)

### Overview
Song Show Plus (by B&H Software) is a Windows-only church presentation tool that CDI currently uses — running on an **expired licence via a system date workaround**. This is the direct replacement target.

### Core Feature Set
- Song library with section display
- Scripture display (limited translations)
- Slide presentation support
- Multi-display output
- Background media (images, video)
- Service order builder
- CCLI number display

### Target Audience
Small churches in North America. Long-standing customer base but minimal growth.

### Pricing
- One-time perpetual licence: ~$200–$400
- **CDI's licence has expired** — they are operating outside licence terms

### Technical Architecture
- Windows desktop application (Win32)
- Not cross-platform
- Local proprietary database format
- DirectX media rendering

### Strengths
- CDI staff already know it — minimal retraining needed as reference
- Covers CDI's basic needs (songs, scripture, slides)
- Stable — doesn't crash during services

### Weaknesses
- **CDI's licence is expired** — operating illegally
- Windows only — no Mac
- No streaming integration
- UI is dated (early 2000s design)
- Proprietary format — data migration requires manual effort
- No meaningful development or updates
- Keyboard navigation is limited
- No confidence monitor

### What CDI Worship Should Learn
- CDI operators know this tool — any UX departures need to be improvements, not just different
- The basic three-column layout (library | queue | preview) is familiar to CDI's team
- Song Show Plus's simplicity is a feature, not a bug — CDI Worship should not be more complex

### What CDI Worship Should Replace It With
- Everything. The entire point of CDI Worship is to permanently replace Song Show Plus with a church-owned, licence-free, modern, cross-platform tool that CDI controls completely.

---

## 7. Faithlife Proclaim

### Overview
Faithlife Proclaim is a cloud-first church presentation platform developed by Faithlife (makers of Logos Bible Software). It is designed around deep integration with the Faithlife ecosystem.

### Core Feature Set
- Song library with CCLI SongSelect integration
- Scripture display (Logos Bible integration — deep)
- Sermon outline slides
- Multi-display output
- Stage display / confidence monitor
- Media backgrounds
- Cloud storage for all content
- Real-time collaboration (multiple operators editing simultaneously)
- Auto-advance slides
- Integrated countdown timers
- Planning Center integration

### Target Audience
Churches already invested in the Faithlife/Logos ecosystem. Small to large. Technology-forward churches comfortable with cloud-first tools.

### Pricing
- Free tier available (basic features)
- Pro tier: ~$25–$50/month (church subscription)
- Deeply discounted if already using Logos Bible Software

### Technical Architecture
- Electron-based desktop application (cross-platform)
- Cloud-first — content stored in Faithlife cloud (requires internet for setup and sync)
- Real-time collaboration via WebSockets
- Logos Bible integration for deep scripture features

### Strengths
- Free tier is genuinely functional for small churches
- Real-time collaboration — worship leader and operator can work simultaneously
- Deepest Bible integration available (powered by Logos)
- Stage display is good
- Cross-platform (Windows + Mac)
- Regular active development
- Cloud backup means content is never lost

### Weaknesses
- Cloud-dependency is a risk for churches with unreliable internet (like CDI during services)
- Faithlife ecosystem lock-in — leaving means losing all your cloud content
- Subscription model — free tier has feature limits
- Performance can lag when cloud sync is active
- Less keyboard-first than keyboard-heavy workflows need
- Customisation is limited compared to open tools

### What CDI Worship Should Learn
- Real-time collaboration (worship leader builds setlist → operator sees it live) is the right future direction for CDI
- Stage display with countdown clock is essential — Proclaim does this well
- Free-to-start pricing model reduces adoption friction

### What CDI Worship Should Beat
- Offline-first — CDI's core must work without internet, period
- No subscription dependency — CDI owns its data and software
- CDI-branded UI — Proclaim is generic
- Keyboard-first live operation

---

## Market Gap Summary

| Feature | EasyWorship | ProPresenter | MediaShout | OpenLP | Quelea | Song Show Plus | Proclaim | **CDI Worship** |
|---------|-------------|--------------|------------|--------|--------|----------------|----------|-----------------|
| Cross-platform | ❌ Win only | ⚠️ Mac-first | ❌ Win only | ✅ | ✅ | ❌ Win only | ✅ | ✅ |
| Licence-free | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ⚠️ Free tier | ✅ |
| Offline-first | ⚠️ | ⚠️ | ⚠️ | ✅ | ✅ | ✅ | ❌ Cloud-first | ✅ |
| Keyboard-first | ❌ | ⚠️ | ❌ | ⚠️ | ❌ | ❌ | ⚠️ | ✅ |
| CDI brand identity | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Non-tech operator UX | ✅ | ❌ | ⚠️ | ⚠️ | ❌ | ✅ | ⚠️ | ✅ |
| Streaming-first design | ❌ | ⚠️ | ❌ | ❌ | ❌ | ❌ | ⚠️ | ✅ |
| Confidence monitor | ⚠️ | ✅ | ❌ | ⚠️ | ❌ | ❌ | ✅ | ✅ |
| Modern UI (2025 standard) | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ⚠️ | ✅ |
| Data ownership | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ | ✅ |

---

## CDI Worship Positioning Statement

> **CDI Worship is the only church presentation tool built specifically for the Spirit-filled church that runs on a shoestring operator budget.**

Every competitor falls into one of two categories:
- **Too expensive** (EasyWorship, ProPresenter, MediaShout, Proclaim) — subscription costs that never end, data you don't own, pricing designed for North American megachurches
- **Too complex or dated** (OpenLP, Quelea, Song Show Plus) — free but built for technical users, visually dated, not designed for today's live-streaming worship service

CDI Worship occupies the space none of them own:

**The single differentiating position:** *Zero-friction live operation for mixed-skill teams.*

This means:
1. **A non-technical volunteer can run a Sunday service after one 20-minute training session** — not because the software is dumbed down, but because every live-service action is unmistakably clear at a glance and reachable with one keyboard shortcut
2. **A keyboard-first workflow** — Escape, Space, arrows, and one-letter hotkeys cover every live action, so operators never lose focus hunting for a button during worship
3. **Two views that are impossible to confuse** — the operator's light-mode control panel and the audience's dark-mode display are architecturally separate; the operator can never accidentally show the controls to the congregation
4. **CDI's brand identity baked in** — not a generic tool with CDI's logo bolted on, but a tool that looks like it was built for Champion Dynamics, with their colours, their fonts, their vocabulary (Praise Set, Scripture Reading, Altar Call — not "Item 1, Item 2")
5. **Offline-first, licence-free, church-owned forever** — no expiry date, no subscription renewal, no cloud dependency during a live service

The secondary differentiator: **designed for the streaming church from day one.** Not retrofitted with an OBS capture hack, but built so the Audience Window is a first-class, clean, 1920×1080, borderless surface that OBS captures perfectly — with CCLI number display built in for streaming compliance.

CDI Worship is not competing with ProPresenter for the megachurch. It is competing with the expired Song Show Plus licence that currently powers CDI's Sunday service — and it wins that comparison in every dimension.

---

*CDI Worship · Champion Dynamics International Ministries · April 2026*
