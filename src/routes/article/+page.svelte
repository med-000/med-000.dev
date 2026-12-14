<script lang="ts">
	import { articles } from '#lib/content.ts';
</script>

{#each articles as article}
	<article>
		<time datetime={article.date}>{article.date.replaceAll('-', '.')}</time>
		{#if article.href}
			<h2><a href={article.href}>{article.title}　↗</a></h2>
			<p>{article.summary}</p>
		{:else}
			<h2>{article.title}</h2>
			{#each article.paragraphs ?? [] as paragraph}
				<p>{paragraph}</p>
			{/each}
		{/if}
	</article>
{/each}
