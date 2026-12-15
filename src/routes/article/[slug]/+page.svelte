<script lang="ts">
	import '@fontsource/zen-kaku-gothic-new/japanese-400.css';
	import '@fontsource/zen-kaku-gothic-new/japanese-700.css';
	import { tick } from 'svelte';
	import { page } from '$app/state';
	import { absoluteMediaUrl } from '#lib/content/media.ts';
	import Starfield from '#lib/sky/Starfield.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
	let post = $derived(data.post);
	let ogImage = $derived(absoluteMediaUrl(post.image, page.url.origin));
	let body = $state<HTMLDivElement>();

	$effect(() => {
		post.html;
		if (!body) return;
		let cancelled = false;
		async function decorateCode() {
			await tick();
			const { default: hljs } = await import('highlight.js/lib/common');
			if (cancelled || !body) return;
			for (const code of body.querySelectorAll<HTMLElement>('pre > code')) {
				const pre = code.parentElement;
				if (!pre || pre.parentElement?.classList.contains('code-frame')) continue;
				const source = code.textContent ?? '';
				const language = code.className.match(/(?:^|\s)language-([\w-]+)/)?.[1] ?? '';
				const highlightLanguage = language === 'svelte' ? 'xml' : language;
				if (highlightLanguage && hljs.getLanguage(highlightLanguage)) {
					code.innerHTML = hljs.highlight(source, { language: highlightLanguage }).value;
					code.classList.add('hljs');
				}
				const frame = document.createElement('div');
				frame.className = 'code-frame';
				const button = document.createElement('button');
				button.type = 'button';
				button.className = 'code-copy';
				button.setAttribute('aria-label', 'コードをコピー');
				button.title = 'コードをコピー';
				const copyIcon = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/></svg>';
			button.innerHTML = copyIcon;
				button.addEventListener('click', async () => {
					try {
						await navigator.clipboard.writeText(source);
						button.textContent = '✓';
						button.classList.add('copied');
						button.setAttribute('aria-label', 'コードをコピーしました');
						button.title = 'コピーしました';
						setTimeout(() => {
							button.innerHTML = copyIcon;
							button.classList.remove('copied');
							button.setAttribute('aria-label', 'コードをコピー');
							button.title = 'コードをコピー';
						}, 2000);
					} catch {
						button.setAttribute('aria-label', 'コードをコピーできませんでした');
						button.title = 'コピーできませんでした';
					}
				});
				pre.before(frame);
				frame.append(pre, button);
			}
		}
		decorateCode();
		return () => { cancelled = true; };
	});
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

<main class="post-page">
	<Starfield detail seedOffset={137} />
	<article class="post">
		<time datetime={post.date}>{post.date.replaceAll('-', '.')}</time>
		<h2>{post.title}</h2>
		{#if post.tags.length}
			<ul class="post-tags" aria-label="タグ">{#each post.tags as tag}<li>{tag}</li>{/each}</ul>
		{/if}
		<div class="body" bind:this={body}>{@html post.html}</div>
	</article>
</main>

<style>
	.post-page { position: relative; isolation: isolate; flex: 1; padding: clamp(48px, 8svh, 100px) 0 80px }
	.post-page :global(.starfield.detail) { mask-image: linear-gradient(to right, #000 0%, #000 calc(50% - 485px), transparent calc(50% - 450px), transparent calc(50% + 450px), #000 calc(50% + 485px), #000 100%) }
	.post { position: relative; z-index: 1; max-width: 900px; margin: 0 auto; padding: clamp(24px, 4.5vw, 64px); border: 1px solid var(--line); border-radius: 18px; background: light-dark(#fff, #242424); box-shadow: 0 20px 70px rgba(0, 0, 0, .08); font-family: 'Zen Kaku Gothic New', 'Space Grotesk Variable', sans-serif }
	.post > time { display: block; color: var(--muted); font: 12px/1.5 ui-monospace, Menlo, monospace; letter-spacing: .08em }
	.post > h2 { margin: 12px 0 16px; font-size: clamp(30px, 4vw, 48px); line-height: 1.4; letter-spacing: -.045em; font-weight: 700 }
	.post-tags { display: flex; flex-wrap: wrap; gap: 7px; list-style: none; margin: 0 0 38px; padding: 0 }
	.post-tags li { padding: 5px 10px; border: 1px solid var(--line); border-radius: 999px; background: var(--surface-subtle); color: var(--muted); font-size: 12px; line-height: 1.4 }
	.body { font-size: 17px; line-height: 1.95; overflow-wrap: anywhere }
	.body :global(h1), .body :global(h2), .body :global(h3), .body :global(h4), .body :global(h5), .body :global(h6) { margin: 2.2em 0 .7em; line-height: 1.45; font-weight: 700; letter-spacing: -.025em; scroll-margin-top: 24px }
	.body :global(h1) { font-size: 2em }
	.body :global(h2) { font-size: 1.65em; padding-bottom: .3em; border-bottom: 1px solid var(--line) }
	.body :global(h3) { font-size: 1.32em }
	.body :global(h4) { font-size: 1.12em }
	.body :global(h5), .body :global(h6) { font-size: 1em }
	.body :global(p), .body :global(ul), .body :global(ol), .body :global(blockquote), .body :global(pre), .body :global(table) { margin: 0 0 1.6em }
	.body :global(strong) { font-weight: 700 }
	.body :global(a) { color: var(--ink); text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--ink) 40%, transparent); text-underline-offset: 4px }
	.body :global(a:hover) { text-decoration-color: var(--ink) }
	.body :global(ul), .body :global(ol) { padding-left: 1.5em }
	.body :global(li) { padding-left: .25em }
	.body :global(li + li) { margin-top: .35em }
	.body :global(li > ul), .body :global(li > ol) { margin: .4em 0 }
	.body :global(li:has(> input[type='checkbox'])) { list-style: none; margin-left: -1.25em }
	.body :global(input[type='checkbox']) { accent-color: var(--ink); margin-right: .5em }
	.body :global(blockquote) { border-left: 2px solid var(--ink); padding: .25em 0 .25em 1.25em; color: var(--muted) }
	.body :global(blockquote p:last-child) { margin-bottom: 0 }
	.body :global(code) { font: .87em/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; background: var(--surface-subtle); border: 1px solid var(--line); border-radius: 4px; padding: .14em .35em }
	.body :global(pre) { overflow-x: auto; padding: 18px 20px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-subtle) }
	.body :global(pre code) { font-size: 13px; color: var(--ink); background: transparent; border: 0; padding: 0 }
	.body :global(.code-frame) { position: relative; overflow: hidden; margin: 0 0 1.6em; border: 1px solid var(--line); border-radius: 12px; background: light-dark(#f5f5f2, #1a1a1a) }
	.body :global(.code-copy) { position: absolute; top: 12px; right: 12px; display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: var(--muted); font: 20px/1 ui-monospace, Menlo, monospace; cursor: pointer }
	.body :global(.code-copy:hover), .body :global(.code-copy:focus-visible), .body :global(.code-copy.copied) { color: var(--ink); background: var(--surface-subtle) }
	.body :global(.code-frame pre) { margin: 0; padding: 26px 60px 26px 28px; border: 0; border-radius: 0; background: transparent }
	.body :global(.hljs-comment), .body :global(.hljs-quote) { color: light-dark(#6d786f, #8a9a8b) }
	.body :global(.hljs-keyword), .body :global(.hljs-selector-tag), .body :global(.hljs-literal) { color: light-dark(#7955ae, #c7a7ff) }
	.body :global(.hljs-string), .body :global(.hljs-regexp), .body :global(.hljs-attr) { color: light-dark(#247c52, #8ed2a4) }
	.body :global(.hljs-number), .body :global(.hljs-built_in), .body :global(.hljs-symbol) { color: light-dark(#a16025, #efbc86) }
	.body :global(.hljs-title), .body :global(.hljs-type), .body :global(.hljs-selector-class), .body :global(.hljs-attribute) { color: light-dark(#2569a8, #8dbcf0) }
	.body :global(.hljs-tag), .body :global(.hljs-name) { color: light-dark(#b74465, #f07d9a) }
	.body :global(hr) { height: 1px; margin: 2.5em 0; border: 0; background: var(--line) }
	.body :global(table) { display: block; width: 100%; overflow-x: auto; border-collapse: collapse; font-size: .9em }
	.body :global(th), .body :global(td) { min-width: 7em; padding: 8px 12px; border-bottom: 1px solid var(--line); text-align: left }
	.body :global(th) { font-weight: 700; background: var(--surface-subtle) }
	.body :global(img) { display: block; max-width: 100%; height: auto; margin: 2em auto .6em; border-radius: 8px }
	.body :global(p:has(> img)) { color: var(--muted); font-size: .85em; text-align: center }
	@media (max-width: 900px) {
		.post-page :global(.starfield.detail) { mask-image: linear-gradient(to right, #000 0%, transparent 14%, transparent 86%, #000 100%) }
		.post { border-radius: 14px }
		.body :global(.code-frame pre) { padding: 20px 52px 20px 18px }
	}
</style>
