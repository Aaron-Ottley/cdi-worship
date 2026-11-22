# Strong's data for CDI Worship

Built from open data, not scraped from any website.

| Data | Source | Licence |
|---|---|---|
| Word-by-word Greek NT with Strong's numbers and grammar | STEPBible TAGNT (Tyndale House Cambridge / STEPBible.org) | CC BY 4.0 — credit required |
| Definitions | Strong's Exhaustive Concordance (1890) via Open Scriptures JSON | CC-BY-SA (JSON version) |

Credit is shown at the bottom of the Strong's view in the app. Keep it.

## Rebuild
1. Download `TAGNT Mat-Jhn` and `TAGNT Act-Rev` from github.com/STEPBible/STEPBible-Data (folder "Translators Amalgamated OT+NT"), and `strongs-greek-dictionary.js` + `strongs-hebrew-dictionary.js` from github.com/openscriptures/strongs.
2. `python3 tools/strongs/build_strongs.py greek-dict.js hebrew-dict.js src/frontend/data/strongs "TAGNT Mat-Jhn....txt" "TAGNT Act-Rev....txt"`

Status: New Testament done. Old Testament (Hebrew, STEPBible TAHOT) not yet added.
