// Map the different crop, scale and drift of each body into the visible sky.
function snapshot(body: HTMLCanvasElement, view: DOMRect, scale: number) {
	const image = document.createElement('canvas');
	image.width = Math.round(view.width * scale);
	image.height = Math.round(view.height * scale);
	const ctx = image.getContext('2d')!;
	const rect = body.getBoundingClientRect();
	const transform = getComputedStyle(body).transform;
	ctx.scale(scale, scale);
	ctx.translate(rect.left + rect.width/2 - view.left, rect.top + rect.height/2 - view.top);
	if (transform !== 'none') {
		const { a, b, c, d } = new DOMMatrix(transform);
		ctx.transform(a, b, c, d, 0, 0);
	}
	const w = body.offsetWidth, h = body.offsetHeight;
	ctx.drawImage(body, -w/2, -h/2, w, h);
	return image;
}

// Sample equal amounts of ink in scanline order. Dense rings receive more
// particles, and nearby rows stay together as they move to the next shape.
export function sample(image: HTMLCanvasElement, count: number) {
	const map = document.createElement('canvas');
	const w = map.width = Math.ceil(image.width/4);
	const h = map.height = Math.ceil(image.height/4);
	const ctx = map.getContext('2d')!;
	ctx.drawImage(image, 0, 0, w, h);
	const pixels = ctx.getImageData(0, 0, w, h).data;
	let total = 0;
	for (let i = 3; i < pixels.length; i += 4) total += pixels[i];
	const points = new Float32Array(count*2);
	let pixel = 0, sum = pixels[3];
	for (let i = 0; i < count; i++) {
		const threshold = total * (i + Math.random()) / count;
		while (sum < threshold) sum += pixels[++pixel*4+3];
		points[i*2] = (pixel%w + Math.random()) * image.width/w;
		points[i*2+1] = (Math.floor(pixel/w) + Math.random()) * image.height/h;
	}
	return points;
}

export function smooth(value: number) {
	const t = Math.max(0, Math.min(1, value));
	return t*t*(3-2*t);
}

export function scatter(
	layer: HTMLCanvasElement,
	from: HTMLCanvasElement,
	to: HTMLCanvasElement,
	done: () => void
) {
	const view = layer.getBoundingClientRect();
	const scale = Math.min(devicePixelRatio, 1600/view.width, 1200/view.height);
	const start = snapshot(from, view, scale);
	const end = snapshot(to, view, scale);
	const w = layer.width = start.width;
	const h = layer.height = start.height;
	const ctx = layer.getContext('2d')!;
	const count = Math.min(11000, Math.max(3200, Math.round(w*h/110)));
	const source = sample(start, count);
	const target = sample(end, count);
	const spread = Math.min(w*.17, h*.38);
	const size = Math.sqrt(w*h/count)*.2;
	const particles = Array.from({length: count}, (_, i) => {
		const angle = Math.random()*Math.PI*2;
		const distance = spread * (.14 + Math.random()**2);
		return {
			dx: distance*Math.cos(angle),
			dy: distance*Math.sin(angle),
			delay: .18*source[i*2+1]/h + .15*Math.random(),
			r: size*(.32+Math.random())
		};
	});

	const begin = performance.now();
	let frame = 0;
	function animate(now: number) {
		const t = Math.min(1, (now-begin)/1550);
		ctx.clearRect(0, 0, w, h);
		const opacity = smooth(t/.24) * smooth((1-t)/.24);
		if (opacity < 1) {
			ctx.globalAlpha = 1-opacity;
			ctx.drawImage(t < .5 ? start : end, 0, 0);
		}
		ctx.globalAlpha = opacity;
		ctx.beginPath();
		for (let i = 0; i < count; i++) {
			const {dx, dy, delay, r} = particles[i];
			const u = smooth((t-delay)/.67);
			const burst = 4*u*(1-u);
			const twist = (u-.5)*2;
			const k = i*2;
			const x = source[k]*(1-u) + target[k]*u + burst*(dx-dy*twist);
			const y = source[k+1]*(1-u) + target[k+1]*u + burst*(dy+dx*twist);
			const radius = r*(1-.42*burst);
			ctx.moveTo(x+radius, y);
			ctx.arc(x, y, radius, 0, Math.PI*2);
		}
		ctx.fill();
		if (t < 1) frame = requestAnimationFrame(animate);
		else done();
	}
	animate(begin);
	return () => cancelAnimationFrame(frame);
}
