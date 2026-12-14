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
