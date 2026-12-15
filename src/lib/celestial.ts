export const scenes = ['Spiral Galaxy', 'Jupiter', 'Supernova', 'Ring Nebula'] as const;
export const bodies = ['Moon', 'Saturn', 'Black Hole', ...scenes, 'Mars'] as const;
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
	else if (body === 'Black Hole') drawBlackHole(brush);
	else if (body === 'Spiral Galaxy') galaxy(brush);
	else if (body === 'Jupiter') jupiter(brush);
	else if (body === 'Mars') mars(brush);
	else if (body === 'Supernova') supernova(brush);
	else nebula(brush);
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

// Draw in opacity bands so thousands of dots share a single fill.
function dust({ctx, dot}: Brush, count: number, sample: (i: number) => [number, number, number]) {
	for (let layer = 0; layer < 4; layer++) {
		ctx.beginPath();
		ctx.globalAlpha = .24 + layer * .25;
		for (let i = layer; i < count; i += 4) {
			const [x, y, size] = sample(i);
			dot(x, y, size);
		}
		ctx.fill();
	}
	ctx.globalAlpha = 1;
}

function galaxy(brush: Brush) {
	const {ctx, random} = brush;
	ctx.rotate(-.4);
	dust(brush, 34000, i => {
		const r = 680 * random() ** 1.35;
		const haze = random() < .25;
		const angle = Math.log(1 + r / 80) * 2.9 + (i % 3) * Math.PI * 2 / 3
			+ (random() + random() - 1) * (haze ? 6 : .68);
		const y = r * Math.sin(angle) * .49 + (random() - .5) * (haze ? 190 : 55);
		return [r * Math.cos(angle), y, (.65 + 2.5 * random() ** 2) * (1.35 - r / 1100)];
	});
}

function jupiter(brush: Brush) {
	const {ctx, random, dot} = brush;
	ctx.rotate(.18);
	const radius = 402;
	ctx.beginPath();
	for (let y = -400; y <= 400; y += 8) {
		for (let x = -400; x <= 400; x += 8) {
			const z = Math.sqrt(radius ** 2 - x*x - y*y);
			if (!z) continue;
			const storm = Math.hypot((x - 120) / 88, (y - 103) / 45);
			const latitude = y + .13*z + 6*Math.sin(x/60 + y/13) + 3*Math.cos(x/18 + y/6)
				+ 26*Math.sin(storm*3) * Math.exp(-storm);
			const band = .64 + .22*Math.cos(latitude/18) + .12*Math.sin(latitude/5);
			const light = Math.max(.08, (.88*z - .65*x - .36*y) / radius);
			const tone = storm < 1.25 ? .59 + .37*Math.cos(storm*7) : band;
			dot(x, y, Math.min(4.5, (.38 + 4.2*tone + random()*.55) * Math.sqrt(light)));
		}
	}
	ctx.fill();
	for (const [x,y,r] of [[-582,48,21],[530,-138,15],[656,-196,9]]) {
		ctx.beginPath();
		dot(x,y,r);
		ctx.fill();
	}
}

function mars({ctx, random, dot}: Brush) {
	const radius = 388;
	ctx.rotate(-.12);
	for (let y = -radius; y <= radius; y += 7) {
		ctx.beginPath();
		for (let x = -radius; x <= radius; x += 7) {
			const depth = Math.sqrt(radius*radius - x*x - y*y);
			if (!depth) continue;
			const dunes = Math.sin(x/48 + Math.sin(y/75)*2) * Math.cos(y/31) + Math.sin((x+y)/13)*.32;
			const basin = Math.hypot((x+105)/90, (y-70)/55);
			const terrain = basin < 1 ? -.35 : dunes*.18;
			const light = Math.max(.12, (.8*depth + .32*x - .12*y)/radius);
			const size = Math.max(.5, (2.1 + terrain + random()*.9)*Math.sqrt(light));
			dot(x, y, size);
		}
		ctx.fill();
	}
}

function nebula(brush: Brush) {
	const {ctx, random} = brush;
	ctx.rotate(.56);
	dust(brush, 30000, i => {
		const a = random()*Math.PI*2;
		const wave = 15*Math.sin(9*a) + 8*Math.cos(21*a) + 5*Math.sin(47*a);
		const ring = i % 3 === 0 ? 315 : 405;
		const r = ring + wave + (random()+random()-1)*115;
		return [Math.cos(a)*r, Math.sin(a)*r*.72, .65 + 2.8*random()**2];
	});
	dust(brush, 1400, () => [(random()-.5)*1240,(random()-.5)*390,.6+random()**6*3.8]);
	ctx.beginPath();
	brush.dot(0,0,8);
	ctx.fill();
}

// A rippled shock front, streamers of ejecta and a bright diffraction cross.
function supernova(brush: Brush) {
	const { ctx, random, dot } = brush;
	ctx.rotate(-.27);
	const tau = Math.PI * 2;
	const rim = (a: number) => 329 + 38*Math.sin(3*a) + 21*Math.cos(7*a)
		+ 12*Math.sin(19*a) + 6*Math.cos(47*a);
	dust(brush, 22000, i => {
		const a = random()*tau;
		const spread = random()+random()-1;
		const r = rim(a) * (i%3 ? 1 : .77) + spread*(24 + 76*Math.sin(a*5)**2);
		return [r*Math.cos(a)*1.14, r*Math.sin(a), .6 + 2.4*random()**2];
	});
	const jets = Array.from({length: 145}, () => {
		const a = random()*tau;
		return { a, length: rim(a)*(.48 + random()*.83), bend: (random()-.5)*.23 };
	});
	dust(brush, 15000, i => {
		const jet = jets[i%jets.length];
		const t = random();
		const a = jet.a + jet.bend*t + (random()+random()-1)*.05;
		return [Math.cos(a)*jet.length*t, Math.sin(a)*jet.length*t, .6 + random()**2*2.5];
	});
	dust(brush, 8000, () => {
		const a = random()*tau;
		const r = 210*random()**2;
		return [Math.cos(a)*r, Math.sin(a)*r, .7 + random()*3*(1-r/210)];
	});
	for (const length of [660, 440, 238, 238]) {
		ctx.beginPath();
		ctx.moveTo(-length, 0);
		ctx.quadraticCurveTo(0, -4, 0, -26);
		ctx.quadraticCurveTo(0, -4, length, 0);
		ctx.quadraticCurveTo(0, 4, 0, 26);
		ctx.quadraticCurveTo(0, 4, -length, 0);
		ctx.fill();
		ctx.rotate(length === 440 ? Math.PI/4 : Math.PI/2);
	}
	ctx.beginPath();
	dot(0, 0, 38);
	ctx.fill();
}
