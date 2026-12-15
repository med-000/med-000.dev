<script lang="ts">
	import { works } from '#lib/content/index.ts';
	import WorkImage from '#lib/work/WorkImage.svelte';
	import TagList from '#lib/ui/TagList.svelte';
	import WorkLinkIcon from '#lib/work/WorkLinkIcon.svelte';
</script>

<div class="work-list">
	{#each works as work}
		{@const externalCard = /^https?:\/\//.test(work.href)}
		<article class="project work-card">
			<a class="card-link" href={work.href} target={externalCard ? '_blank' : undefined} rel={externalCard ? 'noopener noreferrer' : undefined} aria-label={work.title}></a>
			<div class="work-image">
				<WorkImage {work} />
			</div>
			<h2>
				{work.title}
				{#if work.links.length}
					<span class="work-links">
						{#each work.links as link}
							<a class="work-link" href={link.href} target="_blank" rel="noopener noreferrer" title={link.platform} aria-label={`${work.title} - ${link.platform}`}>
								<WorkLinkIcon platform={link.platform} />
							</a>
						{/each}
					</span>
				{/if}
			</h2>
			<p>{work.summary}</p>
			<TagList tags={work.tags} />
		</article>
	{/each}
</div>

<style>
	.work-list { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 36px 18px }
	.work-list article { border: 0; margin: 0; padding: 0 }
	@media (max-width: 1100px) { .work-list { grid-template-columns: repeat(3, minmax(0, 1fr)) } }
	@media (max-width: 740px) { .work-list { grid-template-columns: 1fr; gap: 52px } }
	.work-card { position: relative }
	.card-link { position: absolute; inset: 0; z-index: 1; border-radius: 10px }
	.work-image {
		position: relative;
		width: 100%;
		aspect-ratio: 2 / 1;
		overflow: hidden;
		border-radius: 8px;
		border: 1px solid color-mix(in srgb, var(--ink) 9%, transparent);
		background: var(--surface-subtle);
		margin-bottom: 12px;
	}
	.work-image:not(:has(img)) { display: none }
	.work-image :global(img) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		margin: 0;
		object-fit: cover;
		object-position: center 24%;
	}
	.work-card h2 { display: flex; align-items: center; gap: 8px; font-size: 18px; overflow-wrap: anywhere }
	.work-card p { font-size: 13px; line-height: 1.6; margin: 8px 0 12px }
	.work-links { position: relative; z-index: 2; display: flex; align-items: center; gap: 8px; margin-left: auto; flex-shrink: 0 }
	.work-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border: 1px solid var(--line);
		border-radius: 8px;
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
</style>
