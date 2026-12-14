<script lang="ts">
	import { onMount } from 'svelte';

	let sky: HTMLCanvasElement;
	let trail: HTMLCanvasElement;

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
			const x = random() * width;
			const y = random() * height;
			const size = random() ** 4;
			ctx.globalAlpha = .27 + size * .47;
			ctx.beginPath();
			ctx.arc(x, y, .58 + size * .95, 0, Math.PI * 2);
			ctx.fill();
		}
	}

	onMount(() => {
		const observer = new ResizeObserver(paint);
		observer.observe(sky);
		const motion = matchMedia('(prefers-reduced-motion: no-preference)');
		// Keep the drawing surface local to the pointer, even on large displays.
		const ctx = trail.getContext('2d')!;
		const reach = 240;
		const lifetime = 330;
		const scale = Math.min(devicePixelRatio, 1.5);
		trail.width = trail.height = Math.round(2 * reach * scale);
		trail.style.width = trail.style.height = 2 * reach + 'px';
		ctx.scale(scale, scale);
		ctx.lineCap = 'round';
		const glow = ctx.createRadialGradient(reach, reach, 0, reach, reach, 14);
		glow.addColorStop(0, 'rgba(0,0,0,.8)');
		glow.addColorStop(.28, 'rgba(0,0,0,.24)');
		glow.addColorStop(1, 'transparent');
		const path: { x: number; y: number; time: number }[] = [];
		let frame = 0;

		function follow(now: number) {
			frame = 0;
			ctx.clearRect(0, 0, reach*2, reach*2);
			const head = path[path.length-1];
			const fade = Math.min(1, (lifetime - (now-head.time)) / 230);
			if (fade <= 0 || !motion.matches) {
				path.length = 0;
				return;
			}
			trail.style.transform = 'translate(' + (head.x-reach) + 'px,' + (head.y-reach) + 'px)';
			let distance = 0;
			for (let i = path.length-2; i >= 0; i--) {
				const a = path[i+1], b = path[i];
				const dx = b.x-a.x, dy = b.y-a.y;
				const length = Math.hypot(dx, dy);
				if (!length) continue;
				// Taper by both age and arc length, so fast sweeps stay compact.
				const steps = Math.ceil(Math.min(length, reach) / 6);
				for (let j = 0; j < steps; j++) {
					const t = j / steps;
					const age = now - a.time + t*(a.time-b.time);
					const weight = 1 - Math.max(age/lifetime, (distance+t*length)/reach);
					if (weight <= 0) break;
					const x = reach + a.x-head.x + t*dx;
					const y = reach + a.y-head.y + t*dy;
					ctx.beginPath();
					ctx.moveTo(x, y);
					ctx.lineTo(x+dx/steps, y+dy/steps);
					ctx.globalAlpha = .12*weight*fade;
					ctx.lineWidth = 8*weight;
					ctx.stroke();
					ctx.globalAlpha = weight**1.5*fade;
					ctx.lineWidth = .4+2.6*weight;
					ctx.stroke();
				}
				distance += length;
				if (distance >= reach || now-b.time >= lifetime) break;
			}

			ctx.globalAlpha = fade;
			ctx.fillStyle = glow;
			ctx.fillRect(reach-14, reach-14, 28, 28);
			ctx.fillStyle = 'black';
			ctx.beginPath();
			ctx.arc(reach, reach, 3*fade, 0, Math.PI*2);
			ctx.fill();
			frame = requestAnimationFrame(follow);
		}

		function trace(event: PointerEvent) {
			if (event.pointerType !== 'mouse' || !motion.matches) return;
			const time = performance.now();
			const last = path[path.length - 1];
			if (last && time - last.time < 6) return;
			const rect = sky.getBoundingClientRect();
			if (event.clientY > rect.bottom) return;
			if (last && (time-last.time > 120 || Math.hypot(event.clientX-rect.left-last.x, event.clientY-rect.top-last.y) > reach)) path.length = 0;
			while (path.length && time-path[0].time > lifetime) path.shift();
			path.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, time });
			if (!frame) frame = requestAnimationFrame(follow);
		}

		window.addEventListener('pointermove', trace, { passive: true });
		return () => {
			observer.disconnect();
			cancelAnimationFrame(frame);
			window.removeEventListener('pointermove', trace);
		};
	});
</script>

<canvas class="starfield" bind:this={sky} aria-hidden="true"></canvas>
<div class="stardust" aria-hidden="true"><canvas bind:this={trail}></canvas></div>

<style>
	.starfield, .stardust {
		position: absolute;
		top: calc(-1 * var(--header-height));
		left: calc(-1 * var(--edge));
		width: 100vw;
		height: calc(100% + var(--header-height));
		pointer-events: none;
	}
	.starfield, .stardust canvas { filter: var(--dots-filter) }
	.stardust { overflow: hidden; z-index: 2 }
	.stardust canvas { display: block }
</style>
