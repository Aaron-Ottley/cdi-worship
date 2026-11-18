# CDI Worship UI redesign plan (EasyWorship-style)

## Context
Aaron knows EasyWorship, ProPresenter and SongShow Plus. He wants CDI Worship to look and behave like EasyWorship before he tests anything else. Reference captured: EasyWorship's official interface image (cdn.easyworship.com/files/software/features/ew-interface.webp) plus ProPresenter image search.

EasyWorship layout to match:
1. Top toolbar, large icon+label buttons: New, Open, Save, Web, Remote (left); On-Live, Alerts, Logo, Black, Clear, Live (right)
2. Left: **Schedule** (service order), songs expand into sections with small thumbnails
3. Center: **Preview** pane: slide thumbnail grid + preview output + prev/next
4. Right: **Live** pane: live slide list + live output + prev/next
5. Bottom **Library** with tabs: Songs, Scriptures, Media, Presentations, Themes
6. Dark grey chrome, blue highlight for selected, status bar bottom

## Scope
IN: restyle + rearrange FreeShow's main screen to the layout above; Preview vs Live behaviour (select a slide to preview, then Go Live).
OUT (for now): rewriting output engine, stage/edit screens, new icons artwork, Windows build.

## Mapping (FreeShow -> target)
| Target | FreeShow component |
|---|---|
| Toolbar | components/main/Top.svelte |
| Schedule | components/show/Projects.svelte (+ ProjectContentList) |
| Preview pane | components/show/Show.svelte + Slides.svelte |
| Live pane | components/output/preview/Preview.svelte |
| Library tabs | components/drawer/Drawer.svelte |
| Layout shell | MainLayout.svelte, public/global.css |

## Phases
- **A. Look/layout** (CSS + labels + toolbar buttons). No behaviour change. Ship and verify first.
- **B. Preview/Live behaviour**: new store `previewMode` (default ON); `slideClick` in Slides.svelte sets a `previewSlide` instead of calling setOutput when on; toolbar/panel "Go Live" button, Enter key and double-click send it live; existing live output pane stays the Live pane.
- Worktrees: NOT parallelisable. Phase A and B both edit Slides.svelte, Top.svelte and global.css. One session.

## Audit summary
| # | Issue found | Fix applied |
|---|---|---|
| 1 | Pass 1: A and B both touch Slides.svelte/Top.svelte | Single session, A before B |
| 2 | Pass 1: "Preview pane" has no component today | Reuse Slides.svelte grid + a small preview box fed by `previewSlide` |
| 3 | Pass 2: no paid services, no API calls | None needed |
| 4 | Pass 3: click-to-live is what operators expect from FreeShow; a bug could stop slides going live on Sunday | `previewMode` setting with off switch; default on only after test; arrow keys/remote keep going live directly |
| 5 | Pass 3: bad build | Previous commit `69605ce` is rollback point; packaged app from it stays in dist |

## Verification
1. `npm run build` clean; package; launch app.
2. Screenshot main window vs EasyWorship reference.
3. Phase B: click slide, live output unchanged; press Enter or Go Live, output changes; setting off restores click-to-live.

## MVP cuts (if scope blows up)
1. Library tab icons/labels, 2. Schedule thumbnails, 3. Toolbar Web/Remote buttons.

## Definition of done
Layout matches reference at a glance; Preview/Live works with setting; build and package clean; committed.
