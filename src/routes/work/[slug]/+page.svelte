<script lang="ts">
	import type { PageProps } from './$types';
	import WorkImage from '#lib/work/WorkImage.svelte';
	import TagList from '#lib/ui/TagList.svelte';
	let { data }: PageProps = $props();
	let work = $derived(data.work);
</script>

<svelte:head>
	<title>{work.title} | med-000.dev</title>
	<meta name="description" content={work.summary} />
</svelte:head>

<article class="work-detail">
	<time datetime={work.date}>{work.date.replaceAll('-', '.')}</time>
	<h1>{work.title}</h1>
	<div class="work-tags"><TagList tags={work.tags} /></div>
	<div class="work-cover">
		<WorkImage {work} />
	</div>
	<p>{work.summary}</p>
	<div class="body">{@html work.html}</div>
</article>

<style>
	.work-detail { max-width: 800px; margin: 0 auto; padding-bottom: 40px }
	h1 { margin: 12px 0 28px; font-size: clamp(32px, 4vw, 50px) }
	.work-cover {
		position: relative;
		width: 100%;
		aspect-ratio: 2 / 1;
		overflow: hidden;
		border-radius: 10px;
		border: 1px solid color-mix(in srgb, var(--ink) 9%, transparent);
		background: var(--surface-subtle);
		margin-bottom: 32px;
	}
	.work-cover:not(:has(img)) { display: none }
	.work-cover :global(img) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
	}
	.work-tags { margin: -8px 0 24px }
	p, .body { font-size: 17px; line-height: 1.9 }
	.body :global(img) { max-width: 100%; height: auto }
	.body :global(a) { text-decoration: underline; text-underline-offset: 3px }
	.body :global(pre) { overflow-x: auto; padding: 16px; border: 1px solid var(--line); border-radius: 8px }
</style>
