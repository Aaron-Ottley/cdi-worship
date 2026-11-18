# CDI Worship (first draft)

Presentation software for Champion Dynamics International Ministries. White-labelled from FreeShow 1.6.0 (GPL-3.0).

## What it does
- Songs with sections (verse, chorus, bridge), arrangements, and CCLI fields
- Bible scripture: public-domain versions built in (KJV, ASV, WEB, Berean, World Messianic); more via online sources or imported files
- Backgrounds, video, images, PDF and PowerPoint slides, timers, overlays
- Multiple outputs: assign audience output to any display (the six-TV wall as one display, the side TV as another), plus a stage view
- Phone/tablet remote: web page on port 5510 (stage view on 5511), same WiFi
- Imports from Song Show Plus (`tools/ssp-import/`), ProPresenter, EasyWorship, OpenLP, Quelea and more

## Run it
```bash
npm install
npm start
```
Package a Mac app: `npm run build` then `npx electron-builder --config config/building/electron-builder.yaml --mac --arm64 --dir -c.mac.notarize=false -c.mac.identity=null`
(Windows installers must be built on Windows or CI; not done yet.)

## Draft status
- Black-and-white theme applied to main UI and web remote/stage pages; no branding or colours yet.
- Not yet verified: song import from real Song Show Plus files, multi-display on the church hardware, Windows build.
- Data folder: Documents/CDI Worship.
