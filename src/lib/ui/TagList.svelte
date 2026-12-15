<script lang="ts">
	let { tags }: { tags: string[] } = $props();
</script>

{#if tags.length}
	<ul class="tag-list" aria-label="タグ">
		{#each tags as tag}<li>{tag}</li>{/each}
	</ul>
{/if}

<style>
	.tag-list { display: flex; flex-wrap: wrap; gap: 5px; list-style: none; margin: 0; padding: 0 }
	li { padding: 3px 7px; border: 1px solid var(--line); border-radius: 4px; color: var(--muted); font: 11px/1.35 ui-monospace, Menlo, monospace }
</style>
