<script lang="ts">
	import { mediaUrl } from '#lib/content/media.ts';
	import type { Work } from '#lib/content/works.ts';

	const noImage = '/no-image.svg';
	let { work, lazy = false }: { work: Work; lazy?: boolean } = $props();
	let sources = $derived([...new Set([...work.images.map(mediaUrl), noImage])]);
	let index = $derived(sources.length ? 0 : -1);
	let src = $derived(sources[index]);
	let githubPreview = $derived(src?.startsWith('https://opengraph.githubassets.com/'));
</script>

{#if src}
	<img
		{src}
		alt={src === noImage ? '' : work.alt}
		loading={lazy ? 'lazy' : 'eager'}
		style:transform={githubPreview ? 'none' : undefined}
		onerror={() => index++}
	/>
{/if}
