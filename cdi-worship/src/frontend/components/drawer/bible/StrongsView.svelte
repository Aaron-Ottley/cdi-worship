<script lang="ts">
    // Strong's view for the Scriptures panel: for the selected verse(s), list every original-language word in order
    // with its Strong's number, pronunciation, grammar and definition (same idea as the Bible Hub "Strong's Lexicon" page).
    // WHY lazy per-book imports: the data is ~11MB for the New Testament alone, so only the book on screen is loaded.
    // Data: STEPBible (Tyndale House, CC BY 4.0) word tagging + Strong's 1890 dictionary (Open Scriptures). See tools/strongs/README.md.

    export let book: number | string | null = null
    export let chapter: number | string | null = null
    export let verses: (number | string)[] = []

    // book number (1-66, standard order) -> data file code
    const BOOK_CODES = ["Gen", "Exo", "Lev", "Num", "Deu", "Jos", "Jdg", "Rut", "1Sa", "2Sa", "1Ki", "2Ki", "1Ch", "2Ch", "Ezr", "Neh", "Est", "Job", "Psa", "Pro", "Ecc", "Sng", "Isa", "Jer", "Lam", "Ezk", "Dan", "Hos", "Jol", "Amo", "Oba", "Jon", "Mic", "Nam", "Hab", "Zep", "Hag", "Zec", "Mal", "Mat", "Mrk", "Luk", "Jhn", "Act", "Rom", "1Co", "2Co", "Gal", "Eph", "Php", "Col", "1Th", "2Th", "1Ti", "2Ti", "Tit", "Phm", "Heb", "Jas", "1Pe", "2Pe", "1Jn", "2Jn", "3Jn", "Jud", "Rev"]

    // ?raw = load the file as plain text and parse it ourselves. WHY: letting the bundler convert 41MB of JSON into JS objects runs out of memory.
    const bookFiles = import.meta.glob("../../../data/strongs/*.json", { query: "?raw", import: "default" })
    type Word = [string, string, string, string, string] // english, original, transliteration, grammar, Strong's number
    type LexiconEntry = { w: string; t: string; d: string; k: string }

    let bookData: { [verse: string]: Word[] } | null = null
    let lexicon: { [key: string]: LexiconEntry } = {}
    let status: "loading" | "ready" | "missing" | "error" = "loading"
    let loadedFor = ""

    $: code = book ? BOOK_CODES[Number(book) - 1] : ""
    $: if (code) load(code)

    async function load(bookCode: string) {
        if (loadedFor === bookCode) return
        loadedFor = bookCode
        status = "loading"
        try {
            const loader = bookFiles[`../../../data/strongs/${bookCode}.json`]
            if (!loader) {
                bookData = null
                status = "missing"
                return
            }
            const lexLoader = bookFiles["../../../data/strongs/lexicon.json"]
            const [b, l]: any[] = await Promise.all([loader(), lexLoader ? lexLoader() : Promise.resolve("{}")])
            bookData = JSON.parse(b)
            lexicon = JSON.parse(l)
            status = "ready"
        } catch (err) {
            console.error("Strong's data failed to load:", err)
            status = "error"
        }
    }

    $: verseList = (verses?.length ? verses : [1]).map((v) => Number(v)).filter((v) => !isNaN(v))
    $: entries = verseList.map((v) => ({ verse: v, words: bookData?.[`${Number(chapter)}:${v}`] || [] }))

    const label = (num: string) => `Strong's ${num.startsWith("H") ? "Hebrew" : "Greek"} ${num.slice(1)}`
</script>

<div class="strongs">
    {#if status === "loading"}
        <p class="note">Loading Strong's…</p>
    {:else if status === "missing"}
        <p class="note">Strong's data is not available for this book.</p>
    {:else if status === "error"}
        <p class="note">Could not load Strong's data. Details are in the app log.</p>
    {:else}
        {#each entries as entry}
            <h3 class="head">Strong's Lexicon · {Number(chapter)}:{entry.verse}</h3>
            {#if !entry.words.length}
                <p class="note">No Strong's tagging found for this verse.</p>
            {/if}
            {#each entry.words as word}
                {@const lex = lexicon[word[4]]}
                <div class="word">
                    <div class="english">{word[0]}</div>
                    <div class="original"><span class="greek">{word[1]}</span> <span class="translit">({word[2]})</span></div>
                    <div class="grammar">{word[3]}</div>
                    <div class="def">
                        <span class="num">{label(word[4])}:</span>
                        {#if lex}{lex.d}{:else}<span class="faded">(no dictionary entry)</span>{/if}
                    </div>
                    {#if lex?.k}<div class="kjv"><span class="faded">KJV:</span> {lex.k}</div>{/if}
                </div>
            {/each}
        {/each}
        <p class="credit">Word data: STEPBible.org / Tyndale House Cambridge (CC BY 4.0), data from github.com/STEPBible/STEPBible-Data. Definitions: Strong's Exhaustive Concordance (1890) via Open Scriptures.</p>
    {/if}
</div>

<style>
    .strongs {
        padding: 10px 18px 30px;
        overflow-y: auto;
        height: 100%;
        user-select: text;
    }
    .head {
        font-size: 1em;
        margin: 8px 0 10px;
        padding: 4px 10px;
        background: var(--primary-darkest);
        border-radius: 6px;
        color: var(--text);
    }
    .word {
        margin-bottom: 18px;
        line-height: 1.45;
    }
    .english {
        font-weight: bold;
        font-size: 1.1em;
        color: var(--text);
    }
    .original {
        color: #7fb2ff;
        font-size: 1.05em;
    }
    .grammar {
        color: #f0a35e;
    }
    .num {
        color: #7fb2ff;
    }
    .def,
    .kjv {
        color: var(--text);
        opacity: 0.92;
    }
    .faded,
    .note,
    .credit {
        opacity: 0.6;
    }
    .credit {
        font-size: 0.75em;
        margin-top: 24px;
    }
</style>
