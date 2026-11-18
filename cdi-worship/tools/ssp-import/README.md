# Song Show Plus -> CDI Worship

Converts SongShow Plus `.sbsong` files into ChordPro `.cho` files that CDI Worship imports.

1. On the church PC, copy the folder that holds the `.sbsong` song files onto a USB stick.
2. Run: `python3 ssp2chordpro.py /path/to/songs -o ssp-converted`
3. In CDI Worship: Import, ChordPro, select all `.cho` files.

Notes
- Verified only against synthetic files (`--selftest`), not real Song Show Plus exports yet.
- Original verse order is stored in each song's notes; sections come out once, in file order.
- Failed files are listed and skipped; the rest still convert.
- Format ported from OpenLP's importer (GPL-3.0).
