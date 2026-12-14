<script lang="ts">
	import { background } from '#lib/content.ts';
</script>

{#each background as entry}
	<article id={'event-' + entry.date}>
		<time datetime={entry.date}>{entry.date.replace('-', '.')}</time>
		<h2><span aria-hidden="true">{entry.icon}</span> {entry.title}</h2>
		<p>{entry.summary}</p>
		<div class="tags">{#each entry.tags as tag}<span>{tag}</span>{/each}</div>
	</article>
{/each}

<style>
	article {
		display: grid;
		grid-template-columns: clamp(110px, 12vw, 168px) minmax(0, 1fr);
		column-gap: clamp(24px, 4vw, 64px);
		align-items: start;
	}
	time { grid-column: 1; grid-row: 1 / span 3; margin-top: 4px }
	h2, p, .tags { grid-column: 2 }
	p { margin-top: 10px }
	@media (max-width: 740px) {
		article { display: block }
		p { margin-top: 16px }
	}
</style>
