<script lang="ts">
	import { articles } from '#lib/content/index.ts';
	import { mediaUrl } from '#lib/content/media.ts';
</script>

<div class="article-list">
	{#each articles as article}
		<article>
			<a href={article.href}>
				<img
					src={mediaUrl(article.image)}
					alt=""
					loading="lazy"
					onerror={({ currentTarget }) => {
						if (currentTarget.getAttribute('src') !== article.cover) currentTarget.setAttribute('src', article.cover);
					}}
				/>
				<div>
					<time datetime={article.date}>{article.date.replaceAll('-', '.')}</time>
					<h2>
						<span class="article-title">{article.title}</span>
						{#if article.href.startsWith('https://')}
							<svg class="external-mark" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.4" role="img" aria-label="外部サイト">
								<path d="M10 2.5h5.5V8M15.5 2.5 7.5 10.5"/><path d="M15.5 10v5.5h-13v-13H8"/>
							</svg>
						{/if}
					</h2>
					<p>{article.summary}</p>
					{#if article.tags.length}
						<ul class="article-tags" aria-label="タグ">
							{#each article.tags as tag}<li>{tag}</li>{/each}
						</ul>
					{/if}
				</div>
			</a>
		</article>
	{/each}
</div>

<style>
	.article-list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px 18px }
	.article-list article { border: 0; margin: 0; padding: 0 }
	a { display: block }
	.article-list a:hover { text-decoration: none }
	.article-list a:hover .article-title { text-decoration: underline; text-underline-offset: 5px }
	img { display: block; width: 100%; aspect-ratio: 1200 / 630; object-fit: cover; border-radius: 8px; border: 1px solid color-mix(in srgb, var(--ink) 9%, transparent); margin-bottom: 12px }
	.article-list h2 { display: flex; align-items: flex-start; gap: 8px; margin: 4px 0 8px; font-size: 18px; font-weight: 500; overflow-wrap: anywhere }
	.article-title { min-width: 0 }
	.external-mark { flex: none; width: 18px; height: 18px; margin: 4px 0 0 auto; color: var(--muted) }
	.article-list p { margin: 0; color: var(--muted); font-size: 13px; line-height: 1.65 }
	.article-tags { display: flex; flex-wrap: wrap; gap: 5px; list-style: none; margin: 12px 0 0; padding: 0 }
	.article-tags li { padding: 3px 7px; border: 1px solid var(--line); border-radius: 5px; color: var(--muted); font: 11px/1.4 ui-monospace, Menlo, monospace }
	@media (max-width: 1100px) { .article-list { grid-template-columns: repeat(3, minmax(0, 1fr)) } }
	@media (max-width: 740px) { .article-list { grid-template-columns: 1fr; gap: 36px } }
</style>
