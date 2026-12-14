export const bodies = ['Moon', 'Saturn', 'Black Hole'] as const;
type Body = typeof bodies[number];

export function drawBody(canvas: HTMLCanvasElement, body: Body) {
	const ctx = canvas.getContext('2d')!;
	ctx.translate(750, 510);
	let seed = 127;
	function random() {
		seed = (seed * 16807) % 2147483647;
		return seed / 2147483647;
	}
	function dot(x: number, y: number, r: number) {
		ctx.moveTo(x + r, y);
		ctx.arc(x, y, r, 0, Math.PI * 2);
	}

	const radius = body === 'Moon' ? 408 : body === 'Saturn' ? 342 : 234;
	const brush = { ctx, radius, random, dot };
	if (body === 'Moon') drawMoon(brush);
	else if (body === 'Saturn') drawSaturn(brush);
	else drawBlackHole(brush);
}

type Brush = {
	ctx: CanvasRenderingContext2D;
	radius: number;
	random: () => number;
	dot: (x: number, y: number, radius: number) => void;
};

function drawMoon({ctx, radius, random, dot}: Brush) {
	// Layered surface relief breaks up the edges of the lunar seas.
	const noise = Array.from({ length: 4096 }, () => random() - .5);
	function terrain(x: number, y: number, size: number) {
		const u = x / size, v = y / size;
		const i = Math.floor(u), j = Math.floor(v);
		const at = (a: number, b: number) => noise[(a & 63) + (b & 63) * 64];
		const mix = (a: number, b: number, t: number) => a + (b-a)*t;
		return mix(
			mix(at(i,j), at(i+1,j), u-i),
			mix(at(i,j+1), at(i+1,j+1), u-i),
			v-j
		);
	}
	const seas = [
		[-144,-178,113], [-255,-68,100], [-207,40,84], [-168,119,63],
		[54,-138,69], [144,-68,83], [276,-117,48], [218,32,60], [96,76,50]
	];
	const craters = [[-78,245,29], [-123,-49,33], [36,-243,23], [188,169,24]];
	for (let i = 0; i < 112; i++) {
		craters.push([random()*820-410, random()*820-410, 5+random()**3*18]);
	}

	ctx.globalAlpha = 1;
	ctx.beginPath();
	ctx.rotate(-.32);
	const pitch = 8;
	const start = -Math.floor(radius / pitch) * pitch;
	for (let y = start; y <= radius; y += pitch) {
		for (let x = start; x <= radius; x += pitch) {
			const z2 = radius*radius - x*x - y*y;
			if (z2 < 0) continue;
			const rough = terrain(x,y,52) + .6*terrain(x,y,20) + .4*terrain(x,y,9);
			const sea = seas.some(([cx,cy,r]) => Math.hypot(x-cx,y-cy) < r*(1+rough*.55));
			let relief = rough*.24 + (sea ? -.34 : 0);
			for (const [cx,cy,r] of craters) {
				if (Math.abs(x-cx) > r*1.35 || Math.abs(y-cy) > r*1.35) continue;
				const d = Math.hypot(x-cx,y-cy)/r;
				if (d < 1.25) relief += d < .85 ? -.38 : .24;
			}
			// Grazing light from the upper left, with a faint rim on the night side.
			const z = Math.sqrt(z2) / radius;
			const light = (-.62*x - .78*y)/radius + .05*z + rough*.09;
			const rim = .5 * Math.exp(-16*z*z);
			const sunlit = Math.pow(Math.max(0, light), .37);
			const density = Math.min(1, rim + sunlit * (1.12 + relief) + .09*z);
			if (density > .07) dot(x, y, density * pitch * .48);
		}
	}
	ctx.fill();

	// Backlit dust follows the bright limb, thinning into the star field.
	for (let layer = 0; layer < 36; layer++) {
		ctx.globalAlpha = .86 * (1-layer/36);
		ctx.beginPath();
		for (let i = 0; i < 390; i++) {
			const offset = random()-.5;
			const a = Math.PI * (1.29 + offset*1.04);
			const r = radius + 1 + (layer+random())**1.4 * .48;
			dot(r*Math.cos(a), r*Math.sin(a), (.5 + random()*1.6) * Math.cos(offset*Math.PI));
		}
		ctx.fill();
	}

	// A few long, tapered meteor trails pass behind the moon.
	for (const [x,y,length] of [[623,-113,346], [-482,157,205], [416,268,117]]) {
		for (let i = 0; i < length*2; i++) {
			const u = random()**2;
			const px = x - length*u, py = y + length*u*.28 + (random()-.5)*(5+u*18);
			if (Math.hypot(px,py) < radius+4) continue;
			ctx.globalAlpha = (1-u)*.76;
			ctx.beginPath();
			dot(px,py,.35+random()*1.1);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
		ctx.beginPath();
		dot(x,y,length/55);
		ctx.fill();
	}
}

function drawSaturn({ctx, radius, random, dot}: Brush) {
	ctx.rotate(-.36);
	const tilt = .24;
	// The globe occludes the far half of the rings.
	function rings(front: boolean) {
		for (let r = 419; r < 728; r += 2.6) {
			if ((r > 568 && r < 584) || (r > 660 && r < 700)) continue;
			ctx.globalAlpha = (.3 + .7 * random()) * (r < 485 || r > 660 ? .38 : 1);
			ctx.beginPath();
			for (let i = 0; i < 550; i++) {
				const a = Math.PI * random() * (front ? 1 : -1);
				const x = r * Math.cos(a);
				const y = r * tilt * Math.sin(a);
				if (!front && x*x + y*y < radius*radius) continue;
				dot(x, y, .6 + random() * 1.7);
			}
			ctx.fill();
		}
	}
	rings(false);
	ctx.globalAlpha = 1;
	ctx.beginPath();
	for (let y = -radius; y <= radius; y += 8) {
		for (let x = -radius; x <= radius; x += 8) {
			const z2 = radius*radius - x*x - y*y;
			if (z2 < 0) continue;
			const z = Math.sqrt(z2);
			const latitude = y - tilt * z;
			const bands = .09 * Math.sin(latitude / 21) + .05 * Math.sin(latitude / 6);
			const shade = (.6*x + .75*y - .18*z) / radius;
			const density = Math.min(1, Math.max(.12, .68 + shade + bands + random()*.13));
			dot(x, y, density * 4.1);
		}
	}
	ctx.fill();
	ctx.globalCompositeOperation = 'destination-out';
	ctx.lineWidth = 68;
	ctx.beginPath();
	ctx.ellipse(0, 0, 543, 543*tilt, 0, .85, Math.PI-.85);
	ctx.stroke();
	ctx.globalCompositeOperation = 'source-over';
	rings(true);
}

function drawBlackHole({ctx, radius, random, dot}: Brush) {
	ctx.rotate(-.31);

	// Each orbit has a near edge and a far edge lifted by gravitational lensing.
	// Leave gaps between the streams so their curvature survives at small sizes.
	for (let layer = 0; layer < 144; layer++) {
		const u = layer/144;
		const orbit = 404 + 325*u;
		const height = 258 + 150*u;
		const disk = 39 + 82*u;
		const band = .6 + .23*Math.cos(28*u) + .17*Math.cos(119*u);
		if (band < .32) continue;
		ctx.globalAlpha = (.5 + .5*random()) * (1-u**2) * band;
		ctx.beginPath();
		for (let i = 0; i < 520; i++) {
			const a = Math.PI * random();
			const x = orbit*Math.cos(a);
			const y = disk*Math.sin(a);
			const jitter = (random()-.5)*(4+u*6);
			const size = (.8+random()*1.65)*(1-.4*x/orbit);
			// Smoothly join the curved image to the flat outer disk.
			const delta = height*height - x*x;
			const bend = Math.sqrt((delta + Math.hypot(delta, height*68)) / 2);
			const back = Math.hypot(y*.72, bend * Math.sin(a)**.25);
			dot(x, -back+jitter, size);
			dot(x, y+jitter, size);
		}
		ctx.fill();
	}

	// Thin secondary image wraps beneath the central shadow.
	for (let layer = 0; layer < 44; layer++) {
		const u = layer/44;
		const r = radius + 13 + 68*u;
		ctx.globalAlpha = (.5+.5*random())*(1-u)**1.5;
		ctx.beginPath();
		for (let i = 0; i < 470; i++) {
			const a = random()*Math.PI;
			const x = Math.cos(a);
			const arc = Math.sin(a);
			const taper = Math.min(1, arc * 3);
			dot(r*x*(1+.26*x**6), r*arc, (.8+random()*1.7)*(1-.36*x)*taper);
		}
		ctx.fill();
	}

	ctx.globalAlpha = 1;
	ctx.beginPath();
	for (let i = 0; i < 330; i++) {
		const a = i*Math.PI*2/330;
		dot(radius*Math.cos(a),radius*Math.sin(a),2.2-1.3*Math.cos(a));
	}
	ctx.fill();
}
