#!/usr/bin/env python3
"""Convert SongShow Plus (.sbsong) song files to ChordPro (.cho) for import into CDI Worship.

WHY a converter instead of patching the app: FreeShow already imports ChordPro, so this keeps the
Song Show Plus migration out of the app's source tree and lets the church re-run it any time.

Binary layout is ported from OpenLP's songshowplus importer (GPL-3.0, same licence as FreeShow):
  4-byte key | 4-byte bytes-to-next-block | [verse blocks: 0x00, number] [custom: 0x00, name-length, name]
  | 1-byte length-descriptor-size | length (1 or 4 bytes, see below) | data
File ends with four NULL bytes.

Usage:
  python3 ssp2chordpro.py INPUT_DIR_OR_FILE [-o OUTPUT_DIR]
  python3 ssp2chordpro.py --selftest
"""
import argparse
import logging
import re
import struct
import sys
import tempfile
from pathlib import Path

log = logging.getLogger("ssp2chordpro")

TITLE, AUTHOR, COPYRIGHT, CCLI_NO = 1, 2, 3, 5
VERSE, CHORUS, BRIDGE = 12, 20, 24
TOPIC, COMMENTS, VERSE_ORDER, SONG_BOOK, SONG_NUMBER, CUSTOM_VERSE = 29, 30, 31, 35, 36, 37
SECTION_NAMES = {VERSE: "Verse", CHORUS: "Chorus", BRIDGE: "Bridge"}


def decode(data: bytes) -> str:
    # Old SSP files are usually Windows-1252; newer ones may be UTF-8. Try strict UTF-8 first
    # because cp1252 never fails and would silently mangle real UTF-8.
    try:
        return data.decode("utf-8")
    except UnicodeDecodeError:
        return data.decode("cp1252", errors="replace")


def read_exact(fh, n: int) -> bytes:
    buf = fh.read(n)
    if len(buf) != n:
        raise struct.error("unexpected end of file")
    return buf


def parse_song(path: Path) -> dict:
    """Return {title, authors, copyright, ccli, sections: [(label, kind, text)], order: [str]}."""
    song = {"title": path.stem, "authors": [], "copyright": "", "ccli": "", "book": "",
            "number": None, "sections": [], "order": []}
    with path.open("rb") as fh:
        while True:
            head = fh.read(4)
            if len(head) < 4:
                break
            (key,) = struct.unpack("<I", head)
            if key == 0:  # file ends with four NULL bytes
                break
            (nxt,) = struct.unpack("<I", read_exact(fh, 4))
            next_start = nxt + fh.tell()
            verse_no, verse_name = 0, ""
            if key in SECTION_NAMES:
                _, verse_no = struct.unpack("BB", read_exact(fh, 2))
            elif key == CUSTOM_VERSE:
                _, name_len = struct.unpack("BB", read_exact(fh, 2))
                verse_name = decode(read_exact(fh, name_len))
            (lds_size,) = struct.unpack("B", read_exact(fh, 1))
            if key == SONG_NUMBER:
                song["number"] = int.from_bytes(read_exact(fh, max(lds_size - 1, 0)), "little")
                continue
            if lds_size in (12, 20):
                (length,) = struct.unpack("<I", read_exact(fh, 4))
            elif lds_size == 2:
                length = 1
            elif lds_size == 9:
                length = 0
            else:
                (length,) = struct.unpack("B", read_exact(fh, 1))
            text = decode(read_exact(fh, length))
            if key == TITLE:
                song["title"] = text.strip() or song["title"]
            elif key == AUTHOR:
                for a in text.split(" / "):
                    parts = a.split(", ")
                    song["authors"].append(f"{parts[1]} {parts[0]}" if len(parts) > 1 else a.strip())
            elif key == COPYRIGHT:
                song["copyright"] = text.strip()
            elif key == CCLI_NO:
                m = re.search(r"\d+", text)
                song["ccli"] = m.group() if m else ""
            elif key in SECTION_NAMES:
                label = f"{SECTION_NAMES[key]} {verse_no}"
                song["sections"].append((label, SECTION_NAMES[key], text))
            elif key == CUSTOM_VERSE:
                song["sections"].append((verse_name or "Section", "Custom", text))
            elif key == VERSE_ORDER:
                song["order"].append(text.strip())
            elif key == SONG_BOOK:
                song["book"] = text.strip()
            else:
                fh.seek(next_start)  # unknown block (topic, comments, ...): skip it
    return song


def to_chordpro(song: dict) -> str:
    out = [f"{{title: {song['title']}}}"]
    if song["authors"]:
        out.append(f"{{artist: {', '.join(song['authors'])}}}")
    if song["copyright"]:
        out.append(f"{{copyright: {song['copyright']}}}")
    if song["ccli"]:
        out.append(f"{{ccli: {song['ccli']}}}")
    if song["order"]:
        out.append(f"{{notes: Original order: {' '.join(song['order'])}}}")
    out.append("")
    for label, kind, text in song["sections"]:
        tag = "chorus" if kind == "Chorus" else "verse"
        out.append(f"{{start_of_{tag}: {label}}}")
        out.append(text.replace("\r\n", "\n").replace("\r", "\n").strip("\n"))
        out.append(f"{{end_of_{tag}}}")
        out.append("")
    return "\n".join(out)


def safe_name(title: str) -> str:
    return re.sub(r'[\\/:*?"<>|]+', "_", title).strip() or "untitled"


def convert(src: Path, dest: Path) -> tuple[int, int]:
    files = [src] if src.is_file() else sorted(src.rglob("*.sbsong"))
    dest.mkdir(parents=True, exist_ok=True)
    ok = bad = 0
    for f in files:
        try:
            song = parse_song(f)
            if not song["sections"]:
                raise ValueError("no lyrics found")
            (dest / f"{safe_name(song['title'])}.cho").write_text(to_chordpro(song), encoding="utf-8")
            ok += 1
        except (struct.error, ValueError, OSError) as err:
            # Keep going: one bad file must not stop a 500-song migration. Report at the end.
            log.error("FAILED %s: %s", f.name, err)
            bad += 1
    return ok, bad


# ---------- self-test: builds synthetic .sbsong files that follow the documented layout ----------
def _text_block(key: int, text: str) -> bytes:
    d = text.encode("utf-8")
    body = bytes([1, len(d)]) + d  # length-descriptor-size 1, then 1-byte length, then data
    return struct.pack("<II", key, len(body)) + body


def _verse_block(key: int, no: int, text: str) -> bytes:
    d = text.encode("utf-8")
    body = bytes([0, no, 1, len(d)]) + d
    return struct.pack("<II", key, len(body)) + body


def _custom_block(name: str, text: str) -> bytes:
    n, d = name.encode("utf-8"), text.encode("utf-8")
    body = bytes([0, len(n)]) + n + bytes([1, len(d)]) + d
    return struct.pack("<II", CUSTOM_VERSE, len(body)) + body


def selftest() -> int:
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        blob = (_text_block(TITLE, "Amazing Grace") + _text_block(AUTHOR, "Newton, John")
                + _text_block(COPYRIGHT, "Public Domain") + _text_block(CCLI_NO, "CCLI 4755360")
                + _verse_block(VERSE, 1, "Amazing grace how sweet the sound\r\nThat saved a wretch like me")
                + _verse_block(CHORUS, 1, "My chains are gone")
                + _custom_block("Tag", "Hallelujah")
                + _text_block(VERSE_ORDER, "Verse 1") + _text_block(VERSE_ORDER, "Chorus 1")
                + struct.pack("<I", 0))
        (tmp / "ag.sbsong").write_bytes(blob)
        (tmp / "broken.sbsong").write_bytes(b"\x01\x00\x00\x00\xff")  # truncated file
        ok, bad = convert(tmp, tmp / "out")
        cho = (tmp / "out" / "Amazing Grace.cho").read_text(encoding="utf-8")
        checks = {
            "1 converted, 1 failed": (ok, bad) == (1, 1),
            "title": "{title: Amazing Grace}" in cho,
            "author flipped": "{artist: John Newton}" in cho,
            "ccli": "{ccli: 4755360}" in cho,
            "verse": "{start_of_verse: Verse 1}" in cho and "That saved a wretch like me" in cho,
            "chorus": "{start_of_chorus: Chorus 1}" in cho,
            "custom section": "{start_of_verse: Tag}" in cho,
            "order note": "Original order: Verse 1 Chorus 1" in cho,
        }
        for name, passed in checks.items():
            print(("PASS " if passed else "FAIL ") + name)
        return 0 if all(checks.values()) else 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input", nargs="?", help="a .sbsong file or a folder containing them")
    ap.add_argument("-o", "--output", default="ssp-converted", help="output folder (default ./ssp-converted)")
    ap.add_argument("--selftest", action="store_true")
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    if args.selftest:
        return selftest()
    if not args.input:
        ap.error("input is required (or use --selftest)")
    ok, bad = convert(Path(args.input).expanduser(), Path(args.output).expanduser())
    print(f"Converted {ok} song(s), {bad} failed -> {args.output}")
    return 0 if bad == 0 else 2


if __name__ == "__main__":
    sys.exit(main())
