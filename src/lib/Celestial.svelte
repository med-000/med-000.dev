<script lang="ts">
	import { onMount } from 'svelte';
	import { bodies, drawBody } from './celestial.ts';
	import { scatter } from './particles.ts';
	import { gravity } from './gravity.ts';

	let current = $state(0);
	let next = $derived((current + 1) % bodies.length);
	let playing = $state(false);

	const canvases: HTMLCanvasElement[] = [];
	let layer: HTMLCanvasElement;
	let switching = $state(false);
	let inView = $state(true);
	let cancel: (() => void) | undefined;

	function finish() {
		cancel?.();
		cancel = undefined;
		switching = false;
	}

	function select(next: number) {
		if (next === current) return;
		const from = switching ? layer : canvases[current];
		finish();
		current = next;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) return;
		switching = true;
		cancel = scatter(layer, from, canvases[next], finish);
	}

	onMount(() => {
		const threshold = .1;
		const observer = new IntersectionObserver(([entry]) => {
			inView = entry.intersectionRatio >= threshold;
			if (!inView) finish();
		}, { threshold });
		observer.observe(layer);
		const reduced = matchMedia('(prefers-reduced-motion: reduce)');
		playing = !reduced.matches;
		const stop = () => { if (reduced.matches) { playing = false; finish(); } };
		reduced.addEventListener('change', stop);
		return () => {
			observer.disconnect();
			finish();
			reduced.removeEventListener('change', stop);
		};
	});

	$effect(() => {
		if (!playing || !inView) return;
		// Give each manually selected body a full interval before advancing.
		const target = next;
		const timer = setTimeout(() => select(target), 8000);
		return () => clearTimeout(timer);
	});
</script>

<div class="celestial" class:paused={!playing || switching || !inView}>
	<div class="bodies" aria-hidden="true">
		{#each bodies as body, i}
			<canvas bind:this={canvases[i]} width="1500" height="1020" class:visible={!switching && current === i} use:drawBody={body} use:gravity></canvas>
		{/each}
		<canvas bind:this={layer} class="particles" class:active={switching}></canvas>
	</div>
	<div class="controls" role="group" aria-label={`天体の切り替え（現在は${bodies[current]}）`}>
		<button class="advance" aria-label="次の天体へ" onclick={() => select(next)}>
			<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
				<path d="M4 12h16m-7-7 7 7-7 7"/>
			</svg>
		</button>
		<button class="playback" aria-label={playing ? '自動切り替えを停止' : '自動切り替えを再生'} onclick={() => playing = !playing}>
			<svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
				<path d={playing ? 'M4 2h2.5v12H4zm5.5 0H12v12H9.5z' : 'M3 2v12l11-6z'}/>
			</svg>
		</button>
	</div>
</div>
