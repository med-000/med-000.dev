<script lang="ts">
	import { onMount } from 'svelte';
	let { detail = false, section = false, seedOffset = 0 }: { detail?: boolean; section?: boolean; seedOffset?: number } = $props();
	let sky: HTMLCanvasElement;

	function paint() {
		const { clientWidth: width, clientHeight: height } = sky;
		const scale = Math.min(devicePixelRatio, 1.5, 2200 / Math.max(width, height));
		sky.width = Math.round(width * scale);
		sky.height = Math.round(height * scale);
		const ctx = sky.getContext('2d')!;
		ctx.scale(scale, scale);
		let seed = 308 + seedOffset;
		const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
		const count = section ? Math.min(480, Math.max(110, width * height / 2400)) : Math.min(650, width * height / 3400);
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

<canvas class="starfield" class:detail class:section bind:this={sky} aria-hidden="true"></canvas>

<style>
	.starfield { position: absolute; top: calc(-1 * var(--header-height)); left: calc(-1 * var(--edge)); width: 100vw; height: calc(100% + var(--header-height)); pointer-events: none; filter: var(--dots-filter); opacity: var(--star-opacity, 1) }
	.starfield.detail { top: -10svh; height: calc(100% + 18svh); opacity: .55; mask-image: linear-gradient(to bottom, black 0%, black 80%, transparent 100%) }
	.starfield.section { top: 0; left: 50%; width: 100vw; height: 100%; transform: translateX(-50%) }
</style>
