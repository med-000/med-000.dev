<script lang="ts">
	import { onMount } from 'svelte';
	import snapshot from './calendar-snapshot.json';

	let calendar = $state(snapshot);
	const offset = $derived(new Date(calendar.start).getUTCDay());
	const shades = [10, 28, 48, 70, 96];

	onMount(() => {
		fetch('/contributions')
			.then(async response => {
				if (response.ok) calendar = await response.json();
			})
			.catch(() => { /* Keep the snapshot while offline. */ });
	});
</script>

<a href="https://github.com/med-000" aria-label="med-000 のGitHub活動履歴">
	<span>GitHub <small>@med-000 ↗</small></span>
	<svg viewBox="0 0 {Math.ceil((calendar.levels.length + offset) / 7) * 12 - 2} 82" aria-hidden="true">
		{#each calendar.levels.split('') as level, i}
			{@const day = i + offset}
			<rect x={Math.floor(day / 7) * 12} y={day % 7 * 12} width="10" height="10" rx="2"
				fill="currentColor" opacity={shades[Number(level)] / 100} />
		{/each}
	</svg>
</a>

<style>
	a { display: grid; gap: 12px; min-width: 0 }
	span { display: flex; justify-content: space-between; align-items: baseline; font-weight: 500 }
	small { color: var(--muted); font: 12px ui-monospace, Menlo, monospace }
	a:hover small { color: var(--ink) }
	svg { display: block; width: 100% }
</style>
