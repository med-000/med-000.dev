// Resample only the monochrome area under the pointer. Keep the original
// alpha map so releasing the pointer restores every dot without drift.
export function gravity(canvas: HTMLCanvasElement, useSection = false) {
	const ctx = canvas.getContext('2d')!;
	const { width, height } = canvas;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	let source: ImageData | undefined;
	let patch: ImageData | undefined;
	let previous: { x: number; y: number; size: number } | undefined;
	let frame = 0;
	let last = 0;
	let active = false;
	let pulseUntil = 0;
	let strength = 0;
	let x = 0, y = 0, targetX = 0, targetY = 0;
	let radius = 0;

	function restore() {
		if (!source || !previous) return;
		const { x, y, size } = previous;
		ctx.putImageData(source, 0, 0, x, y, size, size);
		previous = undefined;
	}

	function draw() {
		if (!source || !patch) return;
		const size = patch.width;
		const left = Math.round(x) - radius;
		const top = Math.round(y) - radius;
		const pixels = source.data;
		const r2 = radius * radius;
		for (let j = 0; j < size; j++) {
			const dy = j - radius;
			for (let i = 0; i < size; i++) {
				const dx = i - radius;
				const distance = (dx*dx + dy*dy) / r2;
				const out = (j*size + i)*4 + 3;
				if (distance >= 1) {
					patch.data[out] = pixels[((top+j)*width + left+i)*4+3];
					continue;
				}
				// Inverse mapping pulls rings of dots inward with a slight twist.
				const pull = strength * (1-distance)**3;
				const sx = left + radius + dx*(1+pull) - dy*pull*.32;
				const sy = top + radius + dy*(1+pull) + dx*pull*.32;
				if (sx < 0 || sy < 0 || sx >= width-1 || sy >= height-1) {
					patch.data[out] = 0;
					continue;
				}
				const ix = Math.floor(sx), iy = Math.floor(sy);
				const fx = sx-ix, fy = sy-iy;
				const k = (iy*width+ix)*4+3;
				const lower = k+width*4;
				const a = pixels[k]*(1-fx) + pixels[k+4]*fx;
				const b = pixels[lower]*(1-fx) + pixels[lower+4]*fx;
				patch.data[out] = a*(1-fy) + b*fy;
			}
		}
		ctx.putImageData(patch, left, top);
		previous = { x: left, y: top, size };
	}

	function animate(now: number) {
		frame = 0;
		const dt = Math.min(50, now-last);
		last = now;
		const follow = 1-Math.exp(-dt/45);
		x += (targetX-x)*follow;
		y += (targetY-y)*follow;
		const goal = active || now < pulseUntil ? (useSection ? 1.1 : .86) : 0;
		strength += (goal-strength)*(1-Math.exp(-dt/(active ? 80 : 110)));
		restore();
		if (!goal && strength < .005) {
			strength = 0;
			return;
		}
		draw();
		if (now < pulseUntil || Math.abs(goal-strength) > .004 || Math.abs(targetX-x)+Math.abs(targetY-y) > .5) {
			frame = requestAnimationFrame(animate);
		}
	}

	function schedule() {
		if (!frame) {
			last = performance.now();
			frame = requestAnimationFrame(animate);
		}
	}

	function move(event: PointerEvent) {
		if (!event.isPrimary || reduced.matches) return;
		const bounds = canvas.getBoundingClientRect();
		const scale = width / canvas.offsetWidth;
		// Undo the slow rotation around the canvas centre.
		const transform = getComputedStyle(canvas).transform;
		const matrix = new DOMMatrix(transform === 'none' ? undefined : transform);
		const dx = (event.clientX - bounds.left - bounds.width/2)*scale;
		const dy = (event.clientY - bounds.top - bounds.height/2)*scale;
		targetX = width/2 + dx*matrix.a + dy*matrix.b;
		targetY = height/2 + dx*matrix.c + dy*matrix.d;
		if (!strength) { x = targetX; y = targetY; }
		radius = useSection
			? Math.min(230, Math.round(Math.min(175, innerWidth*.27)*scale))
			: Math.min(200, Math.round(Math.min(145, innerWidth*.23)*scale));
		source ??= ctx.getImageData(0, 0, width, height);
		if (patch?.width !== radius*2) patch = ctx.createImageData(radius*2, radius*2);
		if (event.type === 'pointerdown' && event.pointerType === 'touch') {
			pulseUntil = performance.now() + 160;
		}
		active = true;
		schedule();
	}

	function release() {
		if (!active) return;
		active = false;
		schedule();
	}

	const listeners = new AbortController();
	const options = { signal: listeners.signal };
	const target = useSection ? canvas.closest('section') ?? canvas : canvas;
	target.addEventListener('pointermove', move, options);
	target.addEventListener('pointerdown', move, options);
	target.addEventListener('pointerleave', release, options);
	target.addEventListener('pointercancel', release, options);
	target.addEventListener('pointerup', release, options);
	window.addEventListener('blur', release, options);
	window.addEventListener('scroll', release, options);
	window.addEventListener('resize', release, options);
	reduced.addEventListener('change', release, options);
	return {
		destroy() {
			cancelAnimationFrame(frame);
			listeners.abort();
		}
	};
}
