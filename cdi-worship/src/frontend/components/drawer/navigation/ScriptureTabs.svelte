<script lang="ts">
    import { onMount } from "svelte"
    import { uid } from "uid"
    import { activePopup, activeScripture, drawerTabsData, labelsDisabled, openScripture, scriptures } from "../../../stores"
    import { customBibleData, getApiBiblesList } from "../bible/scripture"
    import { getAccess } from "../../../utils/profile"
    import { keysToID } from "../../helpers/array"
    import Icon from "../../helpers/Icon.svelte"
    import T from "../../helpers/T.svelte"
    import MaterialButton from "../../inputs/MaterialButton.svelte"
    import NavigationSections from "./NavigationSections.svelte"

    // CDI: the versions the church uses most, in the order they should appear. Anything else follows alphabetically.
    // 1 KJV, 2 NKJV, 3 NLT, 4 NIV, 5 Amplified (NKJV and NLT only appear if the Bible service offers them).
    function bibleRank(name: string = ""): number {
        if (/^new king james|nkjv/i.test(name)) return 2
        if (/^king james|kjv/i.test(name) && !/cambridge|thai/i.test(name)) return 1
        if (/^new living translation|\bnlt\b/i.test(name)) return 3
        if (/^new international version/i.test(name)) return 4
        if (/^amplified/i.test(name)) return 5
        return 99
    }

    // First run on a new PC: add the church's main versions (the ones the Bible service offers) next to FreeShow's built-in defaults. Only once, so a removed Bible stays removed.
    onMount(async () => {
        try {
            if (localStorage.getItem("cdiDefaultBiblesAdded")) return
            const list = (await getApiBiblesList()).map((a: any) => customBibleData(a))
            const pick = (re: RegExp, exclude?: RegExp) => list.find((b: any) => (b.language === "eng" || b.language === "en") && re.test(b.name) && !(exclude && exclude.test(b.name)))
            const wanted = [pick(/^king james/i, /cambridge/i), pick(/^new king james/i), pick(/^new living translation/i), pick(/^new international version/i, /reader|anglici/i), pick(/^amplified/i)].filter(Boolean)
            if (!wanted.length) return
            scriptures.update((a) => {
                wanted.forEach((bible: any) => {
                    if (Object.values(a).some((x: any) => x.id === bible.sourceKey || bibleRank(x.customName || x.name) === bibleRank(bible.name))) return // already in the list (same version, even under a different source id)
                    a[uid()] = { name: bible.name, api: true, id: bible.sourceKey, metadata: { copyright: bible.copyright }, attributionRequired: bible.attributionRequired, attributionString: bible.attributionString }
                })
                return a
            })
            localStorage.setItem("cdiDefaultBiblesAdded", "1")
        } catch (err) {
            console.warn("Could not preload default Bibles (offline?):", err)
        }
    })

    const profile = getAccess("scripture")
    $: readOnly = profile.global === "read"

    $: activeSubTab = $drawerTabsData.scripture?.activeSubTab || ""

    $: scripturesList = keysToID($scriptures)

    $: collections = scripturesList.filter((a) => a.collection)
    $: apiBibles = scripturesList.filter((a) => a.api)
    $: localBibles = scripturesList.filter((a) => !a.collection && !a.api)
    $: favoritesList = scripturesList.filter((a) => a.favorite)

    let sections: any[] = []
    $: sections = [...(favoritesList.length ? [[{ id: "TITLE", label: "category.favourites" }, ...convertToButton(favoritesList)]] : []), [{ id: "TITLE", label: "scripture.collections" }, ...convertToButton(collections)], [{ id: "TITLE", label: "scripture.bibles_section" }, ...convertToButton(localBibles), ...(localBibles.length && apiBibles.length ? [{ id: "SEPARATOR", label: "API" }] : []), ...convertToButton(apiBibles)]]

    function convertToButton(categories: any[]) {
        return categories
            .sort((a, b) => (b.customName || b.name).localeCompare(a.customName || a.name))
            .reverse()
            .sort((a, b) => bibleRank(a.customName || a.name) - bibleRank(b.customName || b.name)) // stable: keeps A-Z inside each rank
            .map((a: any) => {
                const icon = a.api ? "scripture_alt" : a.collection ? "collection" : "scripture"
                const count = a.collection?.versions?.length || 0
                return { id: a.id, label: a.customName || a.name, icon, count, onDoubleClick: () => startScripture() }
            })
    }

    function startScripture() {
        openScripture.set({ play: true, book: Number($activeScripture.reference?.book || 1), chapter: $activeScripture.reference?.chapters[0], verses: $activeScripture.reference?.verses })
    }

    function newScripture() {
        activePopup.set("import_scripture")
    }

    function createCollection() {
        activePopup.set("create_collection")
    }

    function updateName(e: any) {
        const { id, value } = e.detail
        scriptures.update((a) => {
            a[id].customName = value
            return a
        })
    }
</script>

<NavigationSections {sections} active={activeSubTab} on:rename={updateName}>
    <div slot="section_0" style={favoritesList.length ? "" : "padding: 8px;{collections.length ? 'padding-top: 12px;' : ''}"}>
        {#if !favoritesList.length}
            <MaterialButton disabled={readOnly || (!apiBibles.length && !localBibles.length)} style="width: 100%;" title="popup.import_scripture" variant="outlined" on:click={createCollection} small>
                <Icon id="add" size={$labelsDisabled ? 0.9 : 1} white={$labelsDisabled} />
                {#if !$labelsDisabled}<T id="new.collection" />{/if}
            </MaterialButton>
        {/if}
    </div>
    <div slot="section_1" style="padding: 8px;{apiBibles.length || localBibles.length ? 'padding-top: 12px;' : ''}">
        {#if favoritesList.length}
            <MaterialButton disabled={readOnly || (!apiBibles.length && !localBibles.length)} style="width: 100%;" title="popup.import_scripture" variant="outlined" on:click={createCollection} small>
                <Icon id="add" size={$labelsDisabled ? 0.9 : 1} white={$labelsDisabled} />
                {#if !$labelsDisabled}<T id="new.collection" />{/if}
            </MaterialButton>
        {:else}
            <MaterialButton style="width: 100%;" title="popup.import_scripture" variant="outlined" disabled={readOnly} on:click={newScripture} small>
                <Icon id="add" size={$labelsDisabled ? 0.9 : 1} white={$labelsDisabled} />
                {#if !$labelsDisabled}<T id="new.scripture" />{/if}
            </MaterialButton>
        {/if}
    </div>
    <div slot="section_2" style="padding: 8px;{apiBibles.length || localBibles.length ? 'padding-top: 12px;' : ''}">
        {#if favoritesList.length}
            <MaterialButton style="width: 100%;" title="popup.import_scripture" variant="outlined" disabled={readOnly} on:click={newScripture} small>
                <Icon id="add" size={$labelsDisabled ? 0.9 : 1} white={$labelsDisabled} />
                {#if !$labelsDisabled}<T id="new.scripture" />{/if}
            </MaterialButton>
        {/if}
    </div>
</NavigationSections>
