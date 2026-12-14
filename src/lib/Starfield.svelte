<script lang="ts">
	import { onMount } from 'svelte';
	let sky: HTMLCanvasElement;

	function paint() {
		const { clientWidth: width, clientHeight: height } = sky;
		const scale = Math.min(devicePixelRatio, 1.5, 2200 / Math.max(width, height));
		sky.width = Math.round(width * scale);
		sky.height = Math.round(height * scale);
		const ctx = sky.getContext('2d')!;
		ctx.scale(scale, scale);
		let seed = 308;
		const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
		const count = Math.min(650, width * height / 3400);
		for (let i = 0; i < count; i++) {
			const size = random() ** 4;
			ctx.globalAlpha = .27 + size * .47;
			ctx.beginPath();
			ctx.arc(random() * width, random() * height, .58 + size * .95, 0, Math.PI * 2);
			ctx.fill();
		}
	}

	onMount(() => {
		const observer = new ResizeObserver(paint);
		observer.observe(sky);
		return () => observer.disconnect();
	});
</script>

<canvas class="starfield" bind:this={sky} aria-hidden="true"></canvas>

<style>
	.starfield { position: absolute; top: calc(-1 * var(--header-height)); left: calc(-1 * var(--edge)); width: 100vw; height: calc(100% + var(--header-height)); pointer-events: none; filter: var(--dots-filter); opacity: var(--star-opacity, 1) }
</style>
