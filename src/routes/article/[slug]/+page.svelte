<script lang="ts">
	import { page } from '$app/state';
	import { absoluteMediaUrl, mediaUrl } from '#lib/media.ts';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	let post = $derived(data.post);
	let ogImage = $derived(absoluteMediaUrl(post.image, page.url.origin));
</script>

<svelte:head>
	<title>{post.title} | med-000.dev</title>
	<meta name="description" content={post.summary} />
	<link rel="canonical" href={page.url.href} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={post.title} />
	<meta property="og:description" content={post.summary} />
	<meta property="og:url" content={page.url.href} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={post.title} />
	<meta name="twitter:description" content={post.summary} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

<article class="post">
	<time datetime={post.date}>{post.date.replaceAll('-', '.')}</time>
	<h2>{post.title}</h2>
	<img class="cover" src={mediaUrl(post.image)} alt="" />
	<div class="body">{@html post.html}</div>
</article>

<style>
	.post { max-width: 760px; margin: 0 auto; padding-bottom: 40px }
	h2 { margin: 12px 0 28px; font-size: clamp(30px, 4vw, 48px); line-height: 1.25; letter-spacing: -.04em }
	.cover { display: block; width: 100%; aspect-ratio: 1200 / 630; object-fit: cover; border-radius: 10px; border: 1px solid color-mix(in srgb, var(--ink) 9%, transparent); margin-bottom: 40px }
	.body { font-size: 17px; line-height: 2; overflow-wrap: anywhere }
	.body :global(h2), .body :global(h3) { margin: 2em 0 .6em; line-height: 1.4 }
	.body :global(p) { margin: 0 0 1.5em }
	.body :global(a) { text-decoration: underline; text-underline-offset: 3px }
	.body :global(pre) { overflow-x: auto; padding: 16px; border: 1px solid var(--line); border-radius: 8px }
	.body :global(img) { max-width: 100%; height: auto }
</style>
