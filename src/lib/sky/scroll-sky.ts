import { sample, smooth } from './particles.ts';

// Keep samples stable so reversing the scroll retraces the same orbits.
export function scrollSky(main: HTMLElement) {
	const layer = main.querySelector<HTMLCanvasElement>('.transit')!;
	const ctx = layer.getContext('2d')!;
	const hero = main.querySelector<HTMLElement>('.bodies')!;
	const skies = [...main.querySelectorAll<HTMLCanvasElement>('.scene')];
	const panels = skies.map(canvas => canvas.closest('section')!);
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const mobile = matchMedia('(max-width: 740px)');
	const count = innerWidth < 741 ? 3200 : 7400;
	const points = new WeakMap<HTMLCanvasElement, Float32Array>();
	const drift = Float32Array.from({length: count * 2}, () => Math.random() - .5);
	let frame = 0;
	let stops: number[] = [];
	let position = window.scrollY;
	let last = 0;

	function coordinates(canvas: HTMLCanvasElement) {
		let data = points.get(canvas);
		if (!data || canvas.classList.contains('particles')) {
			data = sample(canvas, count);
			for (let i = 0; i < data.length; i += 2) {
				data[i] /= canvas.width;
				data[i+1] /= canvas.height;
			}
			points.set(canvas, data);
		}
		return data;
	}

	function paint(now: number) {
		frame = 0;
		if (mobile.matches) {
			position = scrollY;
			layer.hidden = true;
			hero.style.opacity = '';
			for (const sky of skies) sky.style.opacity = '';
			return;
		}
		// Let the particles coast briefly after the native scroll comes to rest.
		const delta = scrollY - position;
		if (reduced.matches || Math.abs(delta) < .5 || Math.abs(delta) > innerHeight) {
			position = scrollY;
		} else {
			position += delta * (1 - Math.exp(-Math.min(32, now-last) / 115));
			schedule();
		}
		last = now;
		const next = stops.findIndex(stop => stop > position);
		const t = next > 0 ? (position - stops[next-1]) / (stops[next] - stops[next-1]) : 0;
		const mix = reduced.matches ? 0 : smooth((t-.05)/.9);
		const alpha = smooth(mix/.24) * smooth((1-mix)/.24);
		const first = main.querySelector<HTMLCanvasElement>('.bodies .visible, .bodies .active');
		const active = alpha > 0 && first;
		layer.hidden = !active;
		for (const [i, surface] of [hero, ...skies].entries()) {
			const fade = active && (i === next || i === next-1) ? 1-alpha : 1;
			surface.style.opacity = String(fade);
		}
		if (!active) return;
		const from = next === 1 ? first : skies[next-2];
		const to = skies[next-1];
		const a = coordinates(from), b = coordinates(to);
		const left = from.getBoundingClientRect(), right = to.getBoundingClientRect();
		const spread = Math.min(innerWidth*.42, innerHeight*.62);
		ctx.clearRect(0,0,innerWidth,innerHeight);
		ctx.globalAlpha = alpha * .85;
		const size = Math.min(2.4, Math.max(1.2, innerWidth / 740));
		for (let i = 0; i < count*2; i += 2) {
			const u = smooth((mix - .2*(drift[i]+.5))/.8);
			const burst = 4*u*(1-u);
			const dx = drift[i]*spread, dy = drift[i+1]*spread;
			const x = (left.x+a[i]*left.width)*(1-u) + (right.x+b[i]*right.width)*u;
			const y = (left.y+a[i+1]*left.height)*(1-u) + (right.y+b[i+1]*right.height)*u + (scrollY-position)*alpha;
			ctx.fillRect(x+burst*(dx-dy*(2*u-1)), y+burst*(dy+dx*(2*u-1)), size, size);
		}
		// Keep the copy readable where the particle stream crosses it.
		ctx.globalCompositeOperation = 'destination-out';
		ctx.globalAlpha = .62;
		for (const block of main.querySelectorAll('.copy, .intro')) {
			const rect = block.getBoundingClientRect();
			if (rect.bottom > 0 && rect.top < innerHeight) {
				ctx.fillRect(rect.left-8, rect.top-8, rect.width+16, rect.height+16);
			}
		}
		ctx.globalCompositeOperation = 'source-over';
	}

	function schedule() {
		if (!mobile.matches && !frame) frame = requestAnimationFrame(paint);
	}
	function resize() {
		if (mobile.matches) return;
		const scale = Math.min(devicePixelRatio, 1.5);
		layer.width = Math.round(innerWidth*scale);
		layer.height = Math.round(innerHeight*scale);
		ctx.setTransform(scale,0,0,scale,0,0);
		stops = [0, ...panels.map(panel => panel.offsetTop)];
		schedule();
	}
	const observer = new ResizeObserver(resize);
	panels.forEach(panel => observer.observe(panel));
	observer.observe(main);
	window.addEventListener('scroll', schedule, {passive: true});
	window.addEventListener('resize', resize);
	reduced.addEventListener('change', schedule);
	function updateMode() {
		if (mobile.matches) {
			cancelAnimationFrame(frame);
			paint(performance.now());
		} else {
			position = scrollY;
			resize();
		}
	}
	mobile.addEventListener('change', updateMode);
	updateMode();
	return { destroy() {
		cancelAnimationFrame(frame);
		mobile.removeEventListener('change', updateMode);
		observer.disconnect();
		window.removeEventListener('scroll', schedule);
		window.removeEventListener('resize', resize);
		reduced.removeEventListener('change', schedule);
	} };
}
