<script lang="ts">
	import { works } from '#lib/content.ts';
</script>

{#each works as work}
	<article>
		<a href={work.href} class="project">
			<img src={work.image} alt={work.alt} />
			<h2>{work.title}　↗</h2>
		</a>
		<p>{work.summary}</p>
	</article>
{/each}
