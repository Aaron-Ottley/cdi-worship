<script lang="ts">
    // EasyWorship-style "Preview" pane: shows the slide selected for preview (not yet live) large,
    // with prev/next and a Go Live button. The live output pane on the right stays what the audience sees.
    import { activeShow, cachedShowsData, goLiveRequest, previewSlide, showsCache } from "../../stores"
    import Icon from "../helpers/Icon.svelte"
    import { getCachedShow } from "../helpers/show"
    import Slide from "../slide/Slide.svelte"

    $: showId = $activeShow?.id || ""
    $: currentShow = $showsCache[showId]
    $: activeLayout = currentShow?.settings?.activeLayout
    $: layoutSlides = currentShow ? getCachedShow(showId, activeLayout, $cachedShowsData)?.layout || [] : []

    // only treat the preview as valid for the show that is open
    $: index = $previewSlide && $previewSlide.id === showId ? $previewSlide.index : -1
    $: layoutSlide = index >= 0 ? layoutSlides[index] : null
    $: slide = layoutSlide ? currentShow?.slides?.[layoutSlide.id] : null

    function step(delta: number) {
        if (!layoutSlides.length) return
        // start from the first slide when nothing is previewed yet
        const next = Math.min(layoutSlides.length - 1, Math.max(0, (index < 0 ? -delta : index) + delta))
        previewSlide.set({ id: showId, index: next })
    }
</script>

<div class="pane">
    <div class="header">
        <span class="title">Preview{currentShow?.name ? ` - ${currentShow.name}` : ""}</span>
        <span class="controls">
            <button title="Previous slide" on:click={() => step(-1)} disabled={!layoutSlides.length}><Icon id="previous" size={1.1} white /></button>
            <span class="count">{index >= 0 ? `Slide ${index + 1} of ${layoutSlides.length}` : "No slide selected"}</span>
            <button title="Next slide" on:click={() => step(1)} disabled={!layoutSlides.length}><Icon id="next" size={1.1} white /></button>
            <button class="golive" title="Send to the outputs [Enter]" on:click={() => goLiveRequest.update((n) => n + 1)} disabled={index < 0}><Icon id="play" size={1.1} white /> Go Live</button>
        </span>
    </div>

    <div class="body">
        {#if slide && layoutSlide && currentShow}
            <div class="card">
                {#key showId + index}
                    <Slide {showId} {slide} show={currentShow} {layoutSlides} {layoutSlide} {index} color={layoutSlide.color} columns={1} noQuickEdit centerPreview />
                {/key}
            </div>
        {:else}
            <p class="empty">Click a slide to preview it here, then press Go Live.</p>
        {/if}
    </div>
</div>

<style>
    .pane {
        flex-shrink: 0;
        height: 38%;
        min-height: 190px;
        display: flex;
        flex-direction: column;
        background: var(--primary-darkest);
        border-top: 2px solid var(--primary-lighter);
    }
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 4px 10px;
        background: var(--primary-darker);
        font-size: 0.85em;
        font-weight: 600;
    }
    .controls {
        display: flex;
        align-items: center;
        gap: 8px;
    }
    .controls button {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 2px 8px;
        background: var(--primary-lighter);
        color: var(--text);
        border: none;
        cursor: pointer;
    }
    .controls button:disabled {
        opacity: 0.4;
        cursor: default;
    }
    .controls .golive {
        background: var(--secondary);
        color: var(--secondary-text);
    }
    .count {
        opacity: 0.7;
        font-weight: 400;
    }
    .body {
        flex: 1;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 8px;
        overflow: hidden;
    }
    .card {
        height: 100%;
        aspect-ratio: 16 / 9;
        max-width: 100%;
        display: flex;
    }
    .card :global(.slide) {
        width: 100%;
    }
    .empty {
        opacity: 0.5;
        font-size: 0.9em;
    }
</style>
