# CDI Worship — FreeShow 1.6.0 audit vs ProPresenter (source read only, not yet run-tested)

## Already in FreeShow (found in src/)
- Imports: ProPresenter, EasyWorship, OpenLP, Quelea, PowerPoint, SongBeamer, MediaShout, OpenSong, ChordPro, VideoPsalm, txt/csv, Zefania/OSIS Bibles (src/frontend/converters)
- Output layers: background, media, overlays, slide content, PDF (src/frontend/components/output/layers)
- Multiple outputs store (`outputs`), per-output `styles`
- Stage layouts (src/frontend/components/stage)
- Scripture module with templates (drawer/bible/scripture.ts); API Bible integration to be confirmed
- Electron services: NDI, Blackmagic, timecode, cloud, content providers, servers (remote)

## Not found / to build
- Song Show Plus importer (none exists; need a sample export)
- Looks-style presets per output (check `styles`/output templates before building)
- Simplified black/white operator theme, CDI naming

## Next
1. Run-test: verse, song, video background, PDF on the correct outputs
2. Confirm API.Bible support; add key slot if missing

## Update (run + source check)
- Dev app starts: remote control on port 5510, stage view on 5511 (verified from the dev log). GUI feature tests not done yet.
- Outputs snap to OS displays (electron/output/helpers/OutputBounds.ts), so the combined 6-TV wall needs NO slicing: set the wall as one display in the OS and assign an output to it. Decision: slicing dropped.
- Bibles: loaded from the ChurchApps content API (api.churchapps.org/content/bibles), with an optional personal API.Bible key ("bibleapi") as fallback. Online requirement confirmed; offline needs imported Zefania/OSIS files.

## Feature walk (remote web UI at localhost:5510, tested in browser pane)
- PASS: Remote UI loads (Projects, Shows, Audio, Overlays, Templates, Scriptures, Functions tabs).
- PASS: Scriptures lists 5 built-in public-domain Bibles (Berean Study, KJV, ASV, WEB, World Messianic). KJV opened: 66 books, chapters, and verses (Genesis 1 verified).
- NOT TESTED (need the desktop window): song creation, backgrounds, video, PDF/PowerPoint slides, sending to outputs/displays, stage view content.
