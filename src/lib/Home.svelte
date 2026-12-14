<script lang="ts">
	import '../routes/composer.css';
	import { drawBody, scenes } from './celestial';
	import { scrollSky } from './scrollSky';
	import { gravity } from './gravity';
	import Hero from './Hero.svelte';
	import Starfield from './Starfield.svelte';
	import Contributions from '#lib/Contributions.svelte';
	import TechStack from '#lib/TechStack.svelte';
	import TagList from '#lib/TagList.svelte';
	import WorkLinkIcon from '#lib/WorkLinkIcon.svelte';
	import { sections } from '#lib/sections.ts';
	import { articles, background, profile, works } from '#lib/content.ts';
	import { mediaUrl } from './media';
	import type { BackgroundEntry } from './background';
	import type { Post } from './posts';
	import type { Work } from './work';

	let backgroundList = $state<HTMLUListElement>();
	let backgroundProbe = $state<HTMLUListElement>();
	let backgroundCount = $state(4);

	let articleList = $state<HTMLUListElement>();
	let articleProbe = $state<HTMLUListElement>();
	let articleCount = $state(6);

	function countFitting(list: HTMLElement | undefined, probe: HTMLElement | undefined, fallback: number) {
		if (!list || !probe) return fallback;
		const section = list.closest('section');
		if (!section) return fallback;
		const listRect = list.getBoundingClientRect();
		if (listRect.width === 0) return fallback;
		const sectionRect = section.getBoundingClientRect();
		const anchor = (list.closest('.section-body') as HTMLElement | null) ?? list;
		const offset = anchor.getBoundingClientRect().top - sectionRect.top;
		const paddingBottom = parseFloat(getComputedStyle(section).paddingBottom) || 0;
		const viewport = Math.min(innerHeight, document.documentElement.clientHeight || innerHeight);
		const height = Math.min(sectionRect.height, viewport);
		const available = height - paddingBottom - offset;
		const style = getComputedStyle(list);
		const gap = parseFloat(style.rowGap) || 0;
		const cols = style.display.includes('grid')
			? Math.max(1, style.gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length)
			: 1;
		const items = Array.from(probe.children);
		let used = 0;
		let count = 0;
		for (let i = 0; i < items.length; i += cols) {
			const rowItems = items.slice(i, i + cols);
			const rowHeight = Math.max(...rowItems.map(item => item.getBoundingClientRect().height));
			const next = used + (count > 0 ? gap : 0) + rowHeight;
			if (next > available) break;
			used = next;
			count += rowItems.length;
		}
		return items.length === 0 ? 0 : Math.min(items.length, Math.max(cols, count));
	}

	$effect(() => {
		let cancelled = false;
		let frame = 0;

		function fit() {
			if (cancelled) return;
			backgroundCount = countFitting(backgroundList, backgroundProbe, 4);
			if (innerWidth <= 740) {
				articleCount = countFitting(articleList, articleProbe, 5);
			} else {
				articleCount = 6;
			}
		}

		fit();
		frame = requestAnimationFrame(fit);
		window.addEventListener('resize', fit);
		document.fonts?.ready.then(fit);
		return () => {
			cancelled = true;
			cancelAnimationFrame(frame);
			window.removeEventListener('resize', fit);
		};
	});
</script>

{#snippet timelineItem(entry: BackgroundEntry, startsYear: boolean, hidden = false)}
	<li {hidden}>
		{#if startsYear}<span class="timeline-year">{entry.date.slice(0, 4)}</span>{/if}
		<a href={'/background#event-' + entry.date}>
			<span class="event-icon" aria-hidden="true">{entry.icon}</span>
			<span>{entry.title}</span>
			<span class="tags">{#each entry.tags as tag}<span>{tag}</span>{/each}</span>
			<time datetime={entry.date}>{entry.date.replace('-', '.')}</time>
		</a>
	</li>
{/snippet}

{#snippet workLinkList(entry: Work, extraClass: string)}
	{#if entry.links.length}
		<span class={`work-links ${extraClass}`}>
			{#each entry.links as link}
				<a class="work-link" href={link.href} target="_blank" rel="noopener noreferrer" title={link.platform} aria-label={`${entry.title} - ${link.platform}`}>
					<WorkLinkIcon platform={link.platform} />
				</a>
			{/each}
		</span>
	{/if}
{/snippet}

{#snippet workCard(entry: Work)}
	{@const externalCard = /^https?:\/\//.test(entry.href)}
	<div class="card">
		<a class="card-link" href={entry.href} target={externalCard ? '_blank' : undefined} rel={externalCard ? 'noopener noreferrer' : undefined} aria-label={entry.title}></a>
		<span class="thumbnail"><img src={mediaUrl(entry.image)} loading="lazy" alt="" /></span>
		<span class="item-title">
			<strong>{entry.title}</strong>
			{@render workLinkList(entry, 'work-links-desktop')}
		</span>
		<p class="excerpt">{entry.summary}</p>
		<TagList tags={entry.tags} />
		<span class="card-foot">
			<time datetime={entry.date}>{entry.date.replaceAll('-', '.')}</time>
			{@render workLinkList(entry, 'work-links-mobile')}
		</span>
	</div>
{/snippet}

{#snippet articleRow(entry: Post, hidden = false)}
	{@const external = /^https?:\/\//.test(entry.href)}
	<li {hidden}>
		<a href={entry.href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
			<time datetime={entry.date}>{entry.date.replaceAll('-', '.')}</time>
			<span class="article-row-title">{entry.title}</span>
		</a>
	</li>
{/snippet}

<main class="home journey" use:scrollSky>
	<canvas class="transit" aria-hidden="true" hidden></canvas>
	<Hero />
	<div class="directory">
		{#each sections as item, i}
			{@const anchor = item.name.toLowerCase()}
			<section id={anchor}>
				<Starfield section seedOffset={i * 97} />
				<canvas class="scene" width="1500" height="1020" aria-hidden="true" use:drawBody={scenes[i]} use:gravity={true}></canvas>
				<div class="copy">
					<h2>
						<a href={item.href}>
							{item.name}<small>{item.label}</small>
							<span aria-hidden="true">
								<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.4">
									<path d="M3 10h14m-6-6 6 6-6 6"/>
								</svg>
							</span>
						</a>
					</h2>
					<div class="section-body">
						{#if item.href === '/about'}
							<div class="profile-row">
								<a class="bio" href={item.href}>
									<div class="bio-copy">
										<strong>{profile.title}</strong>
										<p class="affiliation">{profile.affiliation}</p>
										<p>{profile.summary}</p>
									</div>
									<img class="portrait" src={mediaUrl(profile.image)} alt="" loading="lazy" />
								</a>
								<TechStack />
								<Contributions />
							</div>
						{:else if item.href === '/background'}
							<ul class="timeline" bind:this={backgroundList}>
								{#each background as entry, i}
									{@render timelineItem(entry, i === 0 || background[i - 1].date.slice(0, 4) !== entry.date.slice(0, 4), i >= backgroundCount)}
								{/each}
							</ul>
							<ul class="timeline timeline-probe" aria-hidden="true" inert bind:this={backgroundProbe}>
								{#each background as entry, i}
									{@render timelineItem(entry, i === 0 || background[i - 1].date.slice(0, 4) !== entry.date.slice(0, 4))}
								{/each}
							</ul>
						{:else if item.href === '/work'}
							<div class="gallery">
								{#each works.slice(0, 5) as entry}
									{@render workCard(entry)}
								{/each}
								<a class="more-work" href="https://github.com/med-000?tab=repositories" target="_blank" rel="noopener noreferrer">
									<span class="more-mark" aria-hidden="true">↗</span>
									<span><strong>More on GitHub</strong><small>その他の制作物</small></span>
								</a>
							</div>
						{:else}
							<div class="gallery article-gallery">
								{#each articles.slice(0, 6) as entry}
									{@const externalArticle = /^https?:\/\//.test(entry.href)}
									<div class="card">
										<a class="card-link" href={entry.href} target={externalArticle ? '_blank' : undefined} rel={externalArticle ? 'noopener noreferrer' : undefined} aria-label={entry.title}></a>
										<span class="thumbnail"><img src={mediaUrl(entry.image)} loading="lazy" alt="" /></span>
										<span class="item-title"><strong>{entry.title}</strong>{#if externalArticle}<svg class="external-mark" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" aria-label="外部サイト"><path d="M10 2.5h5.5V8M15.5 2.5 7.5 10.5"/><path d="M15.5 10v5.5h-13v-13H8"/></svg>{/if}</span>
										<span class="card-foot">
											<time datetime={entry.date}>{entry.date.replaceAll('-', '.')}</time>
										</span>
									</div>
								{/each}
							</div>
							<ul class="article-titles" bind:this={articleList}>
								{#each articles as entry, idx}
									{@render articleRow(entry, idx >= articleCount)}
								{/each}
							</ul>
							<ul class="article-titles article-probe" aria-hidden="true" inert bind:this={articleProbe}>
								{#each articles as entry}
									{@render articleRow(entry)}
								{/each}
							</ul>
						{/if}
					</div>
				</div>
			</section>
		{/each}
	</div>
</main>

<style>
	#work .gallery { gap: 12px }
	.card { position: relative }
	#work .gallery .card {
		display: flex;
		flex-direction: column;
		background: var(--surface);
		border: 1px solid var(--line);
		box-shadow: var(--card-shadow);
		padding: 12px;
		border-radius: 14px;
		min-width: 0;
		transition: border-color .2s ease, box-shadow .2s ease;
	}
	.card-link { position: absolute; inset: 0; z-index: 1; border-radius: inherit }
	#work .gallery time { margin: 0 }
	#work .card-foot { display: flex; align-items: center; gap: 8px; margin-top: auto; padding-top: 6px }
	.work-links { position: relative; z-index: 2; display: flex; align-items: center; gap: 6px; margin-left: auto; flex-shrink: 0 }
	.work-links-mobile { display: none }
	.work-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border: 1px solid var(--line);
		border-radius: 7px;
		background: var(--surface);
		color: var(--muted);
		transition: color .2s ease, border-color .2s ease, background-color .2s ease, transform .2s ease;
	}
	.work-link:is(:hover, :focus-visible) {
		color: var(--ink);
		border-color: var(--ink);
		background: var(--surface-subtle);
		transform: translateY(-1px);
	}
	#work .gallery strong { overflow-wrap: anywhere }
	#work .thumbnail { flex-shrink: 0; aspect-ratio: 2.2 }
	#work .gallery .card:is(:hover, :focus-within) {
		border-color: color-mix(in srgb, var(--ink) 32%, transparent);
		box-shadow: var(--card-shadow-hover);
	}
	.directory #about .copy { gap: 30px }
	.directory #about h2 a { position: relative }
	#about .profile-row { grid-template-columns: minmax(0, 1fr); gap: 30px }
	#about .bio {
		display: grid;
		grid-template-columns: minmax(0, 1fr) clamp(104px, 13vw, 176px);
		align-items: center;
		gap: clamp(16px, 2vw, 28px);
		text-align: left;
	}
	#about .bio > div { min-width: 0 }
	#about .bio strong {
		display: block;
		font-size: clamp(42px, 5.6vw, 78px);
		font-weight: 500;
		line-height: 1;
		letter-spacing: -.05em;
	}
	#about .bio .affiliation {
		margin-top: 10px;
		font-size: clamp(16px, 1.7vw, 22px);
		color: var(--ink);
	}
	#about .bio p {
		margin-top: 16px;
		font-size: 16px;
		line-height: 1.8;
		white-space: pre-line;
	}
	#about .bio .portrait { width: 100%; justify-self: end }
	#work .excerpt { color: var(--muted); font-size: 15px; line-height: 1.65; margin: 6px 0; display: -webkit-box; -webkit-box-orient: vertical; line-clamp: 2; -webkit-line-clamp: 2; overflow: hidden }
	.item-title { display: flex; align-items: flex-start; gap: 6px }
	.item-title strong { min-width: 0 }
	.external-mark { width: 16px; height: 16px; flex: none; margin-top: 3px; color: var(--muted) }
	.section-body { display: contents }
	#background .timeline-probe { position: absolute; inset: 0 0 auto; visibility: hidden; pointer-events: none }
	.article-titles { display: none }
	.article-probe { position: absolute; inset: 0 0 auto; visibility: hidden; pointer-events: none }
	.article-titles [hidden] { display: none }
	.more-work { display: none }
	.article-titles { list-style: none; margin: 0; padding: 0 }
	.article-titles li + li { border-top: 1px solid color-mix(in srgb, var(--line) 55%, transparent) }
	.article-titles a {
		display: grid;
		grid-template-columns: 10ch minmax(0, 1fr);
		gap: 16px;
		align-items: baseline;
		padding: 13px 0;
	}
	.article-titles time {
		margin: 0;
		font: 13px/1.6 ui-monospace, Menlo, monospace;
		color: var(--muted);
		white-space: nowrap;
	}
	.article-row-title {
		font-size: 16px;
		line-height: 1.65;
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, var(--ink) 45%, transparent);
		text-underline-offset: 5px;
		text-decoration-thickness: 1px;
		overflow-wrap: anywhere;
	}
	.article-titles a:is(:hover, :focus-visible) .article-row-title {
		text-decoration-color: var(--ink);
	}
	@media (max-width: 740px) {
		.section-body {
			position: relative;
			grid-column: 1;
			grid-row: 2;
			align-self: start;
			display: flex;
			flex-direction: column;
			justify-content: flex-start;
			margin-top: 0;
			width: 100%;
		}
		#about .profile-row { gap: 16px }
		#about .bio {
			grid-template-columns: minmax(0, 1fr);
			justify-items: center;
			text-align: center;
			gap: 16px;
		}
		#about .bio .portrait { order: -1; width: 84px; justify-self: center }
		#about .bio strong { font-size: clamp(34px, 9vw, 48px) }
		#about .bio p { margin-top: 8px; font-size: 14px; line-height: 1.6; margin-inline: auto }
		#work .gallery {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 10px;
			grid-auto-flow: row;
			grid-auto-columns: auto;
			overflow: visible;
			padding-bottom: 0;
		}
		#work .gallery .card { width: 100%; padding: 11px }
		#work .more-work {
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			min-width: 0;
			padding: 14px;
			border: 1px solid var(--line);
			border-radius: 14px;
			background: var(--surface-subtle);
		}
		#work .more-mark { display: grid; place-items: center; width: 36px; height: 36px; border: 1px solid var(--line); border-radius: 50%; font-size: 22px }
		#work .more-work strong { display: block; font-size: 16px; line-height: 1.3 }
		#work .more-work small { display: block; margin-top: 6px; font-size: 11px; letter-spacing: 0; white-space: normal }
		#work .more-work:is(:hover, :focus-visible) { border-color: var(--ink) }
		#work .thumbnail { aspect-ratio: 16 / 10; margin-bottom: 8px }
		#work .excerpt,
		#work :global(.tag-list) { display: none }
		#work .work-links-desktop { display: none }
		#work .work-links-mobile { display: flex }
		#work .item-title { margin-bottom: 8px }
		#work .gallery strong { font-size: 15px; line-height: 1.4 }
		#work .work-link { width: 24px; height: 24px; border-radius: 6px }
		#work .work-link :global(svg) { width: 14px; height: 14px }
		#work .card-foot { justify-content: space-between; padding-top: 2px; min-height: 24px }
		.article-gallery { display: none }
		.article-titles { display: block }
		.article-probe { display: block }
	}
</style>
