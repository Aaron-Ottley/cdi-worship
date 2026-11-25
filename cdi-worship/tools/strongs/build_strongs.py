#!/usr/bin/env python3
"""Build CDI Worship's offline Strong's data from open sources (NOT scraped from any website).

Inputs (download once, see README.md):
  - STEPBible TAGNT (Greek NT) / TAHOT (Hebrew OT) tagged text  -- CC BY 4.0, Tyndale House Cambridge / STEPBible.org
  - OpenScriptures Strong's dictionaries (Strong's 1890, JSON by Open Scriptures, CC-BY-SA)
Outputs (one small JSON per book so the app loads only what it needs):
  public/strongs/<Book>.json   {"10":[ ["english","original","translit","Noun - Accusative Feminine Singular","G4082"], ... ]}  keyed by chapter.verse
  public/strongs/lexicon.json  {"G4082": {"w":"πήρα","t":"pēra","d":"A sack...","k":"bag"}}
WHY per-book files: the whole Bible is ~20MB of word data and an operator only ever needs the book on screen.
"""
import json, re, sys, collections
from pathlib import Path

NOUN_CASE = {"N": "Nominative", "G": "Genitive", "D": "Dative", "A": "Accusative", "V": "Vocative"}
GENDER = {"M": "Masculine", "F": "Feminine", "N": "Neuter"}
NUMBER = {"S": "Singular", "P": "Plural"}
TYPE = {"N": "Noun", "V": "Verb", "A": "Adjective", "ADV": "Adverb", "CONJ": "Conjunction", "PREP": "Preposition",
        "T": "Article", "P": "Personal Pronoun", "R": "Relative Pronoun", "D": "Demonstrative Pronoun",
        "C": "Reciprocal Pronoun", "K": "Correlative Pronoun", "I": "Interrogative Pronoun", "X": "Indefinite Pronoun",
        "Q": "Correlative or Interrogative Pronoun", "F": "Reflexive Pronoun", "S": "Possessive Pronoun",
        "PRT": "Particle", "INJ": "Interjection", "COND": "Conditional", "HEB": "Hebrew Word", "ARAM": "Aramaic Word"}
TENSE = {"P": "Present", "I": "Imperfect", "F": "Future", "A": "Aorist", "R": "Perfect", "L": "Pluperfect"}
VOICE = {"A": "Active", "M": "Middle", "P": "Passive", "E": "Middle or Passive", "D": "Middle Deponent",
         "N": "Passive Deponent", "O": "Passive Deponent", "Q": "Impersonal Active"}
MOOD = {"I": "Indicative", "S": "Subjunctive", "O": "Optative", "M": "Imperative", "N": "Infinitive", "P": "Participle"}
PERSON = {"1": "1st Person", "2": "2nd Person", "3": "3rd Person"}


def decode_greek_morph(code: str) -> str:
    """'N-ASF' -> 'Noun - Accusative Feminine Singular' (same style the study sites use)."""
    try:
        parts = code.split("-")
        base = parts[0]
        if base == "V":
            # V-PAI-3S, V-PAP-NSM, V-ANN
            tvm = parts[1] if len(parts) > 1 else ""
            tense = TENSE.get(tvm[0:1], "") if not tvm[0:1].isdigit() else TENSE.get(tvm[1:2], "")
            if tvm[:1].isdigit():  # 2nd aorist etc: 2AAI
                tense = "2nd " + TENSE.get(tvm[1:2], "")
                voice, mood = tvm[2:3], tvm[3:4]
            else:
                voice, mood = tvm[1:2], tvm[2:3]
            out = [TENSE and tense, VOICE.get(voice, ""), MOOD.get(mood, "")]
            tail = parts[2] if len(parts) > 2 else ""
            if mood == "P" and len(tail) == 3:
                out += [NOUN_CASE.get(tail[0], ""), GENDER.get(tail[2], ""), NUMBER.get(tail[1], "")]
            elif tail:
                out += [PERSON.get(tail[0], ""), NUMBER.get(tail[1:2], "")]
            return "Verb - " + " ".join(x for x in out if x)
        label = TYPE.get(base, base)
        rest = "".join(parts[1:])
        # pronouns with person: P-1NS ; others: CASE GENDER NUMBER
        words = []
        if base in ("P", "S", "F") and rest[:1] in PERSON:
            words += [PERSON[rest[0]]]
            rest = rest[1:]
        if len(rest) >= 3 and rest[0] in NOUN_CASE:
            words += [NOUN_CASE[rest[0]], GENDER.get(rest[2], ""), NUMBER.get(rest[1], "")]
        elif len(rest) == 2 and rest[0] in NOUN_CASE:
            words += [NOUN_CASE[rest[0]], NUMBER.get(rest[1], "")]
        elif rest == "NUI" or rest == "N":
            words += ["Indeclinable" if rest == "NUI" else ""]
        elif rest:
            words += [rest]
        words = [w for w in words if w]
        return label + (" - " + " ".join(words) if words else "")
    except Exception:
        return code


def norm_strongs(code: str) -> str:
    """'G0514' -> 'G514'; strips STEP suffixes like '_A' and '{...}' extras."""
    m = re.match(r"([GH])0*(\d+)", code)
    return f"{m.group(1)}{m.group(2)}" if m else ""


def load_js_dict(path: Path, var: str) -> dict:
    s = path.read_text(encoding="utf-8")
    start = s.index("{", s.index(var))
    end = s.rindex("}")
    return json.loads(s[start:end + 1])


def build_greek(tagnt_files, out_dir: Path, lexicon: dict, wanted: set):
    books = collections.OrderedDict()
    for f in tagnt_files:
        for line in Path(f).read_text(encoding="utf-8").splitlines():
            m = re.match(r"^(\w+)\.(\d+)\.(\d+)([\[({][^\])}]*[\])}])?#(\d+)=(\S+)\t", line)
            if not m:
                continue
            book, ch, vs, alt, _pos, wtype = m.groups()
            # [x.y] = the KJV verse number when it differs from the Greek editions (e.g. Php 1:16/17 swap); use the KJV number
            if alt and alt.startswith("["):
                am = re.match(r"\[(\d+)\.(\d+)\]", alt)
                if am:
                    ch, vs = am.group(1), am.group(2)
            kjv_style = "K" in wtype.upper()  # Traditional (KJV-style) text preferred; others only as a per-verse fallback
            cols = line.split("\t")
            if len(cols) < 5:
                continue
            orig = cols[1]
            gm = re.match(r"(.*?)\s*\((.*)\)\s*$", orig)
            surface, translit = (gm.group(1), gm.group(2)) if gm else (orig, "")
            english = cols[2].strip()
            sm = re.match(r"(G\d+)\w*=(\S+)", cols[3])
            if not sm:
                continue
            num = norm_strongs(sm.group(1))
            morph = decode_greek_morph(sm.group(2))
            wanted.add(num)
            books.setdefault(book, collections.OrderedDict()).setdefault(f"{int(ch)}:{int(vs)}", []).append(
                (kjv_style, [english, surface, translit, morph, num]))
    write_books(books, out_dir)


def write_books(books, out_dir: Path):
    """Prefer KJV-style / read-text words; if a verse has none (text differs between editions), use whatever words exist."""
    for book, verses in books.items():
        clean = collections.OrderedDict()
        for ref, words in verses.items():
            preferred = [w for ok, w in words if ok] or [w for _ok, w in words]
            clean[ref] = preferred
        (out_dir / f"{book}.json").write_text(json.dumps(clean, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print("wrote", book, len(clean), "verses")


H_NOUN = {"c": "Common", "p": "Proper", "g": "Gentilic"}
H_STEM = {"q": "Qal", "N": "Niphal", "p": "Piel", "P": "Pual", "h": "Hiphil", "H": "Hophal", "t": "Hithpael", "o": "Polel", "O": "Polal",
          "r": "Hithpolel", "m": "Poel", "M": "Poal", "k": "Palel", "K": "Pulal", "Q": "Qal Passive", "l": "Pilpel", "L": "Polpal",
          "f": "Hithpalpel", "D": "Nithpael", "j": "Pealal", "i": "Pilel", "u": "Hothpaal", "c": "Tiphil", "v": "Hishtaphel",
          "w": "Nithpalel", "y": "Nithpoel", "z": "Hithpoel"}
H_ASPECT = {"p": "Perfect", "q": "Sequential Perfect", "i": "Imperfect", "w": "Sequential Imperfect", "h": "Cohortative", "j": "Jussive",
            "v": "Imperative", "r": "Participle Active", "s": "Participle Passive", "a": "Infinitive Absolute", "c": "Infinitive Construct"}
H_GENDER = {"m": "Masculine", "f": "Feminine", "b": "Both", "c": "Common"}
H_NUMBER = {"s": "Singular", "p": "Plural", "d": "Dual"}
H_PERSON = {"1": "1st Person", "2": "2nd Person", "3": "3rd Person"}
H_PARTICLE = {"a": "Affirmation", "d": "Definite Article", "e": "Exhortation", "i": "Interrogative", "j": "Interjection",
              "m": "Demonstrative", "n": "Negative", "o": "Object Marker", "r": "Relative", "c": "Conditional"}


def decode_hebrew_segment(seg: str) -> str:
    """One morpheme code like 'Ncfsa' / 'Vqp3ms' / 'HR' -> readable label; unknown shapes fall back to the raw code."""
    seg = seg.lstrip("H") if seg.startswith("H") and len(seg) > 1 and seg[1].isupper() else seg
    if not seg:
        return ""
    t, rest = seg[0], seg[1:]
    try:
        if t == "N":
            kind = H_NOUN.get(rest[:1], "")
            bits = [GENDER.get({"m": "M", "f": "F"}.get(rest[1:2], ""), "") if rest[1:2] in "mf" else "", H_NUMBER.get(rest[2:3], "")]
            return " ".join(x for x in ["Noun -", kind] + bits if x)
        if t == "V":
            stem, aspect = H_STEM.get(rest[:1], ""), H_ASPECT.get(rest[1:2], "")
            tail = rest[2:]
            person = H_PERSON.get(tail[:1], "") if tail[:1].isdigit() else ""
            tail = tail[1:] if person else tail
            gender = H_GENDER.get(tail[:1], "") if tail else ""
            number = H_NUMBER.get(tail[1:2], "") if len(tail) > 1 else ""
            return " ".join(x for x in ["Verb -", stem, aspect, person, gender, number] if x)
        if t == "A":
            return "Adjective"
        if t == "R":
            return "Preposition"
        if t == "C":
            return "Conjunction"
        if t == "D":
            return "Adverb"
        if t == "P":
            return "Pronoun"
        if t == "S":
            return "Pronominal Suffix"
        if t == "T":
            return "Particle - " + H_PARTICLE.get(rest[:1], "") if rest[:1] in H_PARTICLE else "Particle"
    except Exception:
        pass
    return seg


def build_hebrew(tahot_files, out_dir: Path, wanted: set):
    """TAHOT lines: ref#pos=type | Hebrew | transliteration | English | Strong's (prefix/{main}/suffix) | morphology."""
    books = collections.OrderedDict()
    for f in tahot_files:
        for line in Path(f).read_text(encoding="utf-8").splitlines():
            m = re.match(r"^(\w{3})\.(\d+)\.(\d+)(?:\([\d.]+\))?#(\d+)=(\S+)\t", line)
            if not m:
                continue
            book, ch, vs, _pos, wtype = m.groups()
            read_text = wtype.startswith("L") or wtype.startswith("Q")  # Leningrad + Qere preferred; other readings only as fallback
            cols = line.split("\t")
            if len(cols) < 6:
                continue
            surface = cols[1].replace("/", "").replace("\\", "").replace("׃", "").strip()
            translit = cols[2].replace(".", "").replace("/", "")
            english = re.sub(r"\s*/\s*", " ", cols[3]).strip()
            main = re.search(r"\{(H\d+)", cols[4]) or re.search(r"(H\d+)", cols[4])
            if not main:
                continue
            num = norm_strongs(main.group(1))
            morph = " + ".join(x for x in (decode_hebrew_segment(seg) for seg in cols[5].split("/")) if x)
            wanted.add(num)
            books.setdefault(book, collections.OrderedDict()).setdefault(f"{int(ch)}:{int(vs)}", []).append(
                (read_text, [english, surface, translit, morph, num]))
    write_books(books, out_dir)


def main():
    if len(sys.argv) < 5:
        sys.exit("usage: build_strongs.py <greek-dict.js> <hebrew-dict.js> <out-dir> <TAGNT/TAHOT file> [more files...]")
    gd, hd, out, *tagnt = sys.argv[1:]
    out_dir = Path(out)
    out_dir.mkdir(parents=True, exist_ok=True)
    greek = load_js_dict(Path(gd), "strongsGreekDictionary")
    hebrew = load_js_dict(Path(hd), "strongsHebrewDictionary")
    wanted: set = set()
    greek_files = [f for f in tagnt if "tahot" not in f.lower()]
    hebrew_files = [f for f in tagnt if "tahot" in f.lower()]
    if greek_files:
        build_greek(greek_files, out_dir, greek, wanted)
    if hebrew_files:
        build_hebrew(hebrew_files, out_dir, wanted)
    lex = {}
    for num in sorted(wanted):
        src = greek if num.startswith("G") else hebrew
        e = src.get(num)
        if not e:
            continue
        d = (e.get("strongs_def") or "").strip()
        deriv = (e.get("derivation") or "").strip()
        lex[num] = {"w": e.get("lemma", ""), "t": e.get("translit") or e.get("xlit") or e.get("pron") or "", "d": ((d[:1].upper() + d[1:]) + (". " + deriv[:1].upper() + deriv[1:] if deriv else "")).strip(),
                    "k": e.get("kjv_def", "")}
    (out_dir / "lexicon.json").write_text(json.dumps(lex, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("lexicon entries:", len(lex))


if __name__ == "__main__":
    main()
