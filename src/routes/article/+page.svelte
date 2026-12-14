<script lang="ts">
	import { articles } from '#lib/content.ts';
	import { mediaUrl } from '#lib/media.ts';
</script>

<div class="article-list">
	{#each articles as article}
		<article>
			<a href={article.href}>
				<img src={mediaUrl(article.image)} alt="" loading="lazy" />
				<div>
					<time datetime={article.date}>{article.date.replaceAll('-', '.')}</time>
					<h2>{article.title}{#if article.href.startsWith('https://')} <span aria-label="外部サイト">↗</span>{/if}</h2>
					<p>{article.summary}</p>
				</div>
			</a>
		</article>
	{/each}
</div>

<style>
	.article-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px }
	.article-list article { border: 0; margin: 0; padding: 0 }
	a { display: block }
	img { display: block; width: 100%; aspect-ratio: 1200 / 630; object-fit: cover; border-radius: 8px; border: 1px solid color-mix(in srgb, var(--ink) 9%, transparent); margin-bottom: 14px }
	h2 { margin: 4px 0 8px; font-size: clamp(18px, 2vw, 24px); font-weight: 500 }
	h2 span { color: var(--muted); font-size: .8em }
	p { margin: 0; color: var(--muted); line-height: 1.7 }
	@media (max-width: 740px) { .article-list { grid-template-columns: 1fr; gap: 36px } }
</style>
