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
            m = re.match(r"^(\w+)\.(\d+)\.(\d+)#(\d+)=(\S+)\t", line)
            if not m:
                continue
            book, ch, vs, _pos, wtype = m.groups()
            if "K" not in wtype.upper():  # keep words found in the Traditional (KJV-style) text only
                continue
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
                [english, surface, translit, morph, num])
    for book, verses in books.items():
        (out_dir / f"{book}.json").write_text(json.dumps(verses, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        print("wrote", book, len(verses), "verses")


def main():
    if len(sys.argv) < 5:
        sys.exit("usage: build_strongs.py <greek-dict.js> <hebrew-dict.js> <out-dir> <TAGNT file> [TAGNT file...]")
    gd, hd, out, *tagnt = sys.argv[1:]
    out_dir = Path(out)
    out_dir.mkdir(parents=True, exist_ok=True)
    greek = load_js_dict(Path(gd), "strongsGreekDictionary")
    hebrew = load_js_dict(Path(hd), "strongsHebrewDictionary")
    wanted: set = set()
    build_greek(tagnt, out_dir, greek, wanted)
    lex = {}
    for num in sorted(wanted):
        src = greek if num.startswith("G") else hebrew
        e = src.get(num)
        if not e:
            continue
        d = (e.get("strongs_def") or "").strip()
        deriv = (e.get("derivation") or "").strip()
        lex[num] = {"w": e.get("lemma", ""), "t": e.get("translit", ""), "d": ((d[:1].upper() + d[1:]) + (". " + deriv[:1].upper() + deriv[1:] if deriv else "")).strip(),
                    "k": e.get("kjv_def", "")}
    (out_dir / "lexicon.json").write_text(json.dumps(lex, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print("lexicon entries:", len(lex))


if __name__ == "__main__":
    main()
