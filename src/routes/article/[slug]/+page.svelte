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
	let titleParts = $derived(
		post.title
			.split(/([A-Za-z0-9][A-Za-z0-9._-]*)/g)
			.filter(Boolean)
			.map(text => ({ text, keep: /^[A-Za-z0-9]/.test(text) && text.length <= 24 }))
	);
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
	<meta property="og:site_name" content="med-000.dev" />
	<meta property="og:title" content={post.title} />
	<meta property="og:description" content={post.summary} />
	<meta property="og:url" content={page.url.href} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content={`${post.title} のカバー画像`} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={post.title} />
	<meta name="twitter:description" content={post.summary} />
	<meta name="twitter:image" content={ogImage} />
	<meta name="twitter:image:alt" content={`${post.title} のカバー画像`} />
</svelte:head>

<main class="post-page">
	<Starfield detail seedOffset={137} />
	<article class="post">
		<div class="post-header">
			<time class="post-date" datetime={post.date}>{post.date.replaceAll('-', '.')}</time>
			<h1 class="post-title">{#each titleParts as part}{#if part.keep}<span class="nowrap">{part.text}</span>{:else}{part.text}{/if}{/each}</h1>
			{#if post.tags.length}
				<ul class="post-tags" aria-label="タグ">{#each post.tags as tag}<li>{tag}</li>{/each}</ul>
			{/if}
		</div>
		<div class="post-content">
			<div class="body" bind:this={body}>{@html post.html}</div>
		</div>
	</article>
</main>

<style>
	.post-page { position: relative; isolation: isolate; flex: 1; padding: clamp(28px, 5.5svh, 60px) 0 clamp(64px, 9svh, 104px) }
	.post-page :global(.starfield.detail) { mask-image: linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%) }
	.post { position: relative; z-index: 1; display: flex; flex-direction: column; gap: clamp(14px, 2vw, 20px); width: 100%; max-width: 800px; margin: 0 auto; color: var(--ink); font-family: 'Zen Kaku Gothic New', 'Space Grotesk Variable', sans-serif }
	.post-header { position: relative; padding: clamp(18px, 3.6vw, 34px) 0 clamp(30px, 4.4vw, 46px); text-align: center }
	.post-date { display: block; margin-bottom: 18px; color: var(--muted); font: 11.5px/1.5 ui-monospace, Menlo, monospace; letter-spacing: .09em; text-align: right }
	.post-title { margin: 0 auto; max-width: 21em; font-size: clamp(28px, 3vw + 12px, 46px); line-height: 1.4; letter-spacing: -.035em; font-weight: 700; overflow-wrap: anywhere; word-break: auto-phrase; text-wrap: balance }
	.post-title .nowrap { white-space: nowrap }
	.post-tags { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; list-style: none; margin: 22px 0 0; padding: 0 }
	.post-tags li { padding: 4px 9px; border: 1px solid var(--line); border-radius: 6px; background: var(--surface-subtle); color: var(--muted); font-size: 11.5px; line-height: 1.4; letter-spacing: .01em }
	.post-content {
		position: relative;
		padding: clamp(30px, 4.4vw, 48px);
		border: 1px solid var(--line);
		border-radius: 20px;
		background: light-dark(#ffffff, #1a1a1a);
		box-shadow:
			0 1px 2px rgba(0, 0, 0, .04),
			0 22px 52px light-dark(rgba(20, 20, 19, .08), rgba(0, 0, 0, .38));
	}
	.body { font-size: 16px; line-height: 1.9; overflow-wrap: anywhere }
	.body > :global(:first-child) { margin-top: 0 }
	.body > :global(:last-child) { margin-bottom: 0 }
	.body :global(h1), .body :global(h2), .body :global(h3), .body :global(h4), .body :global(h5), .body :global(h6) { margin: 2em 0 .7em; line-height: 1.5; font-weight: 700; letter-spacing: -.02em; scroll-margin-top: 24px; text-wrap: balance; word-break: auto-phrase }
	.body :global(h1) { font-size: 1.6em }
	.body :global(h2) { position: relative; font-size: 1.42em; padding-bottom: .45em; border-bottom: 1px solid var(--line) }
	.body :global(h2)::after { content: ''; position: absolute; left: 0; bottom: -1px; width: 2.4em; height: 2px; border-radius: 999px; background: var(--ink); opacity: .7 }
	.body :global(h3) { font-size: 1.22em; padding-left: .65em; border-left: 3px solid color-mix(in srgb, var(--ink) 32%, transparent) }
	.body :global(h4) { font-size: 1.08em }
	.body :global(h5), .body :global(h6) { font-size: 1em; color: var(--muted) }
	.body :global(p), .body :global(ul), .body :global(ol), .body :global(blockquote), .body :global(pre), .body :global(table) { margin: 0 0 1.55em }
	.body :global(p) { text-wrap: pretty }
	.body :global(strong) { font-weight: 700 }
	.body :global(a) { color: var(--ink); text-decoration: underline; text-decoration-thickness: 1px; text-decoration-color: color-mix(in srgb, var(--ink) 38%, transparent); text-underline-offset: .22em }
	.body :global(a:hover) { text-decoration-color: var(--ink); background: color-mix(in srgb, var(--ink) 6%, transparent) }
	.body :global(a[href^='http'])::after { content: '↗'; display: inline-block; margin-left: .18em; color: var(--muted); font-size: .78em; line-height: 1 }
	.body :global(ul), .body :global(ol) { padding-left: 1.45em }
	.body :global(ul > li)::marker { color: color-mix(in srgb, var(--ink) 42%, transparent) }
	.body :global(ol > li)::marker { color: var(--muted); font: 600 .88em/1 ui-monospace, Menlo, monospace }
	.body :global(li) { padding-left: .2em }
	.body :global(li + li) { margin-top: .35em }
	.body :global(li > ul), .body :global(li > ol) { margin: .4em 0 }
	.body :global(li:has(> input[type='checkbox'])) { list-style: none; margin-left: -1.2em; padding-left: 0 }
	.body :global(input[type='checkbox']) { accent-color: var(--ink); margin: 0 .5em 0 0; vertical-align: -.08em }
	.body :global(blockquote) { padding: .95em 1.15em; border: 1px solid var(--line); border-left: 3px solid color-mix(in srgb, var(--ink) 45%, transparent); border-radius: 0 10px 10px 0; background: var(--surface-subtle); color: var(--muted) }
	.body :global(blockquote p) { margin-bottom: .8em }
	.body :global(blockquote p:last-child) { margin-bottom: 0 }
	.body :global(code) { font: .85em/1.5 ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--ink); background: var(--surface-subtle); border: 1px solid var(--line); border-radius: 5px; padding: .13em .38em; -webkit-box-decoration-break: clone; box-decoration-break: clone }
	.body :global(pre) { overflow-x: auto; padding: 18px 20px; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-subtle); -webkit-overflow-scrolling: touch; scrollbar-width: thin; scrollbar-color: color-mix(in srgb, var(--ink) 22%, transparent) transparent }
	.body :global(pre)::-webkit-scrollbar { height: 8px }
	.body :global(pre)::-webkit-scrollbar-thumb { border: 2px solid transparent; border-radius: 999px; background: color-mix(in srgb, var(--ink) 22%, transparent); background-clip: content-box }
	.body :global(pre code) { font-size: 13px; line-height: 1.65; color: var(--ink); background: transparent; border: 0; padding: 0 }
	.body :global(.code-frame) { --code-bg: light-dark(#f5f5f2, #171717); position: relative; overflow: hidden; margin: 0 0 1.55em; border: 1px solid var(--line); border-radius: 12px; background: var(--code-bg) }
	.body :global(.code-copy) { position: absolute; top: 12px; right: 12px; display: grid; place-items: center; width: 36px; height: 36px; padding: 0; border: 0; border-radius: 6px; background: var(--code-bg); color: var(--muted); font: 20px/1 ui-monospace, Menlo, monospace; cursor: pointer; transition: color .2s, background .2s }
	.body :global(.code-copy:hover), .body :global(.code-copy:focus-visible), .body :global(.code-copy.copied) { color: var(--ink); background: var(--surface-subtle) }
	.body :global(.code-frame pre) { margin: 0; padding: 26px 60px 26px 28px; border: 0; border-radius: 0; background: transparent }
	.body :global(.code-frame) > :global(pre code) { font-size: 13px }
	.body :global(.hljs-comment), .body :global(.hljs-quote) { color: light-dark(#6d6d6d, #949494); font-style: italic }
	.body :global(.hljs-keyword), .body :global(.hljs-selector-tag), .body :global(.hljs-literal), .body :global(.hljs-section) { color: light-dark(#141413, #fafafa); font-weight: 600 }
	.body :global(.hljs-string), .body :global(.hljs-regexp), .body :global(.hljs-attr), .body :global(.hljs-template-tag), .body :global(.hljs-template-variable) { color: light-dark(#555555, #cfcfcf) }
	.body :global(.hljs-number), .body :global(.hljs-built_in), .body :global(.hljs-symbol), .body :global(.hljs-bullet) { color: light-dark(#2e2e2e, #e8e8e8) }
	.body :global(.hljs-title), .body :global(.hljs-type), .body :global(.hljs-selector-class), .body :global(.hljs-selector-id), .body :global(.hljs-attribute) { color: light-dark(#141413, #ffffff); font-weight: 600 }
	.body :global(.hljs-tag), .body :global(.hljs-name) { color: light-dark(#434343, #d8d8d8) }
	.body :global(.hljs-meta) { color: var(--muted) }
	.body :global(.hljs-addition) { color: var(--ink); background: color-mix(in srgb, var(--ink) 8%, transparent) }
	.body :global(.hljs-deletion) { color: var(--muted); background: var(--surface-subtle) }
	.body :global(hr) { height: 1px; margin: 2.6em auto; border: 0; background: linear-gradient(to right, transparent, var(--line) 15%, color-mix(in srgb, var(--ink) 22%, transparent) 50%, var(--line) 85%, transparent) }
	.body :global(table) { display: block; width: 100%; max-width: 100%; overflow-x: auto; border-collapse: collapse; font-size: .88em; line-height: 1.6; -webkit-overflow-scrolling: touch }
	.body :global(th), .body :global(td) { min-width: 6em; padding: 10px 13px; border-bottom: 1px solid var(--line); text-align: left; vertical-align: top }
	.body :global(th) { border-bottom-color: var(--line); background: var(--surface-subtle); font-weight: 700; white-space: nowrap }
	.body :global(tbody tr:nth-child(even) td) { background: color-mix(in srgb, var(--ink) 2.5%, transparent) }
	.body :global(tbody tr:last-child td) { border-bottom: 0 }
	.body :global(img) { display: block; max-width: 100%; height: auto; margin: 1.8em auto .7em; border: 1px solid var(--line); border-radius: 10px; box-shadow: var(--card-shadow) }
	.body :global(p:has(> img)) { color: var(--muted); font-size: .85em; line-height: 1.6; text-align: center }
	.body :global(kbd) { font: .82em/1 ui-monospace, Menlo, monospace; padding: .2em .45em; border: 1px solid var(--line); border-bottom-width: 2px; border-radius: 5px; background: var(--surface-subtle) }
	.body :global(mark) { padding: .05em .25em; border-radius: 3px; background: color-mix(in srgb, var(--ink) 18%, transparent); color: inherit }
	.body :global(details) { margin: 0 0 1.55em; padding: .85em 1em; border: 1px solid var(--line); border-radius: 10px; background: var(--surface-subtle) }
	.body :global(summary) { cursor: pointer; font-weight: 700 }
	.body :global(details[open] summary) { margin-bottom: .8em }
	@media (min-width: 741px) {
		.body { font-size: 17px }
	}
	@media (max-width: 740px) {
		.post-page { padding: 0 0 46px }
		.post-page :global(.starfield.detail) { mask-image: linear-gradient(to bottom, #000 0%, #000 72%, transparent 100%) }
		.post { width: auto; max-width: none; margin-inline: calc(-1 * var(--edge)); gap: 10px }
		.post-header { padding: 18px clamp(18px, 4.8vw, 22px) 26px }
		.post-date { margin-bottom: 14px }
		.post-title { font-size: clamp(24px, 6.4vw, 32px); letter-spacing: -.03em }
		.post-tags { margin-top: 16px }
		.post-tags li { padding: 4px 8px; font-size: 11px }
		.post-content { padding: 26px clamp(18px, 4.8vw, 22px) 38px; border: 0; border-radius: 0; box-shadow: none }
		.body { font-size: 16px; line-height: 1.9 }
		.body :global(h1) { font-size: 1.5em }
		.body :global(h2) { font-size: 1.35em }
		.body :global(h3) { font-size: 1.2em; padding-left: .55em }
		.body :global(ul), .body :global(ol) { padding-left: 1.35em }
		.body :global(blockquote) { padding: .85em 1em }
		.body :global(pre) { padding: 14px 16px; border-radius: 8px }
		.body :global(pre code) { font-size: 12.5px }
		.body :global(.code-frame) { margin-bottom: 1.45em; border-radius: 10px }
		.body :global(.code-frame pre) { padding: 16px 48px 16px 16px }
		.body :global(.code-frame) > :global(pre code) { font-size: 12.5px }
		.body :global(.code-copy) { top: 8px; right: 8px; width: 32px; height: 32px; font-size: 18px }
		.body :global(th), .body :global(td) { min-width: 5.5em; padding: 8px 10px }
		.body :global(img) { margin: 1.5em auto .55em; border-radius: 8px }
	}
</style>
