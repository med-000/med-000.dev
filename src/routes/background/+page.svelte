<script lang="ts">
	import { background } from '#lib/content/index.ts';
	const years = [...new Set(background.map((entry) => entry.date.slice(0, 4)))];
	// Keep existing month links pointing to the earliest entry for that month.
	const monthLinks = new Map(background.map(entry => [entry.date, entry.slug]));
</script>

<div class="history">
	{#each years as year}
		<div class="year-group">
			<h2 class="year-heading">{year}</h2>
			{#each background.filter((entry) => entry.date.startsWith(year)) as entry}
				<article id={'event-' + entry.slug}>
					<time id={monthLinks.get(entry.date) === entry.slug ? 'event-' + entry.date : undefined} datetime={entry.date}>{entry.date.replace('-', '.')}</time>
					<div class="event-body">
						<h3><span aria-hidden="true">{entry.icon}</span> {entry.title}</h3>
						{#if entry.summary}<p>{entry.summary}</p>{/if}
						{#if entry.tags.length}<div class="tags">{#each entry.tags as tag}<span>{tag}</span>{/each}</div>{/if}
					</div>
				</article>
			{/each}
		</div>
	{/each}
</div>

<style>
	.history { position: relative; padding-left: 38px }
	.history::before { content: ''; position: absolute; top: 7px; bottom: 12px; left: 7px; width: 1px; background: var(--line) }
	.year-group + .year-group { margin-top: 28px }
	.history .year-heading { position: relative; margin: 0 0 12px; font: 500 15px/1.4 ui-monospace, Menlo, monospace; letter-spacing: .12em; color: var(--ink) }
	.year-heading::before { content: ''; position: absolute; top: 5px; left: -36px; width: 11px; height: 11px; border-radius: 50%; background: var(--ink); box-shadow: 0 0 0 4px var(--bg) }
	article {
		position: relative;
		display: grid;
		grid-template-columns: 94px minmax(0, 1fr);
		column-gap: clamp(16px, 2vw, 30px);
		align-items: start;
		padding: 8px 0;
	}
	.history article + article { border: 0; margin: 4px 0 0; padding-top: 8px }
	article::before { content: ''; position: absolute; top: 15px; left: -34px; width: 7px; height: 7px; border-radius: 50%; background: var(--muted); box-shadow: 0 0 0 3px var(--bg) }
	.history time { margin: 3px 0 0; font-size: 13px }
	.event-body { min-width: 0 }
	h3 { margin: 0; font-size: 20px; font-weight: 500; line-height: 1.4 }
	h3 span { margin-right: 4px }
	.history .event-body p { margin: 5px 0 8px; font-size: 15px; line-height: 1.65 }
	.tags { gap: 5px }
	.tags span { padding: 3px 7px; font-size: 12px }
	@media (max-width: 740px) {
		.history { padding-left: 30px }
		.year-heading::before { left: -28px }
		article { display: block; padding: 7px 0 14px }
		.history article + article { padding-top: 7px }
		article::before { left: -26px }
		.history time { margin: 0 0 5px }
	}
</style>
