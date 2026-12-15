<script lang="ts">
	import { onMount } from 'svelte';
	let trail: HTMLCanvasElement;

	onMount(() => {
		const motion = matchMedia('(prefers-reduced-motion: no-preference)');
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
			const head = path.at(-1);
			if (!head) return;
			const fade = Math.min(1, (lifetime - (now-head.time)) / 230);
			if (fade <= 0 || !motion.matches) { path.length = 0; return; }
			trail.style.transform = `translate(${head.x-reach}px,${head.y-reach}px)`;
		let distance = 0;
		for (let i = path.length-2; i >= 0; i--) {
			const a = path[i+1], b = path[i];
			const dx = b.x-a.x, dy = b.y-a.y;
			const length = Math.hypot(dx, dy);
			if (!length) continue;
			const steps = Math.ceil(Math.min(length, reach) / 6);
			for (let j = 0; j < steps; j++) {
				const t = j / steps;
				const age = now - a.time + t*(a.time-b.time);
				const weight = 1 - Math.max(age/lifetime, (distance+t*length)/reach);
				if (weight <= 0) break;
				ctx.beginPath();
				ctx.moveTo(reach + a.x-head.x + t*dx, reach + a.y-head.y + t*dy);
				ctx.lineTo(reach + a.x-head.x + (t+1/steps)*dx, reach + a.y-head.y + (t+1/steps)*dy);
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
			const last = path.at(-1);
			if (last && time-last.time < 6) return;
			if (last && (time-last.time > 120 || Math.hypot(event.clientX-last.x, event.clientY-last.y) > reach)) path.length = 0;
			while (path.length && time-path[0].time > lifetime) path.shift();
			path.push({ x: event.clientX, y: event.clientY, time });
			if (!frame) frame = requestAnimationFrame(follow);
		}

		window.addEventListener('pointermove', trace, { passive: true });
		return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', trace); };
	});
</script>

<div class="glow" aria-hidden="true"><canvas bind:this={trail}></canvas></div>

<style>
	.glow { position: fixed; inset: 0; z-index: 20; pointer-events: none; overflow: hidden; opacity: var(--glow-opacity, 1) }
	canvas { display: block; filter: var(--dots-filter) }
</style>
