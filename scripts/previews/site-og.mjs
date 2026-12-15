import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';

const width = 1200;
const height = 630;
const titleFont = 'scripts/fonts/Michroma-Regular.ttf';
const bodyFont = 'scripts/fonts/SpaceGrotesk-Regular.ttf';

function seededRandom(seed) {
	let value = seed;
	return () => (value = value * 16807 % 2147483647) / 2147483647;
}

// Paint the same white-on-black dot scenes as the home page canvases.
function scenePixels() {
	const pixels = new Float32Array(width * height).fill(5);
	const mask = new Uint8Array(width * height);
	const cos = Math.cos(-.31);
	const sin = Math.sin(-.31);
	const scale = .8;
	const centerX = 1152;
	const centerY = 322;

	function dotToMask(x, y, radius) {
		const rx = x * cos - y * sin;
		const ry = x * sin + y * cos;
		const px = centerX + rx * scale;
		const py = centerY + ry * scale;
		const r = radius * scale;
		const left = Math.max(0, Math.floor(px - r - 1));
		const right = Math.min(width - 1, Math.ceil(px + r + 1));
		const top = Math.max(0, Math.floor(py - r - 1));
		const bottom = Math.min(height - 1, Math.ceil(py + r + 1));
		for (let y2 = top; y2 <= bottom; y2++) {
			const dy = y2 + .5 - py;
			for (let x2 = left; x2 <= right; x2++) {
				const dx = x2 + .5 - px;
				const distance = Math.hypot(dx, dy);
				if (distance > r + .5) continue;
				const coverage = Math.min(1, Math.max(0, r + .5 - distance));
				const value = Math.round(coverage * 255);
				const index = y2 * width + x2;
				if (value > mask[index]) mask[index] = value;
			}
		}
	}

	function fadeAt(y) {
		const top = 48.5;
		const topFade = top + (height - top) * .15;
		const bottomFade = top + (height - top) * .79;
		if (y < topFade) return Math.min(1, Math.max(0, (y - top) / (topFade - top)));
		if (y > bottomFade) return Math.min(1, Math.max(0, (height - y) / (height - bottomFade)));
		return 1;
	}

	function applyMask(alpha) {
		for (let y = 0; y < height; y++) {
			const fade = fadeAt(y);
			if (fade <= 0) continue;
			const row = y * width;
			for (let x = 0; x < width; x++) {
				const coverage = mask[row + x] / 255;
				if (!coverage) continue;
				const a = coverage * alpha * fade;
				pixels[row + x] += (255 - pixels[row + x]) * a;
			}
		}
	}

	// Starfield in the hero.
	const randomStars = seededRandom(308);
	const starCount = Math.min(650, width * height / 3400);
	for (let i = 0; i < starCount; i++) {
		const size = randomStars() ** 4;
		const alpha = .27 + size * .47;
		const sx = randomStars() * width;
		const sy = randomStars() * height;
		const sr = .58 + size * .95;
		const left = Math.max(0, Math.floor(sx - sr - 1));
		const right = Math.min(width - 1, Math.ceil(sx + sr + 1));
		const top = Math.max(0, Math.floor(sy - sr - 1));
		const bottom = Math.min(height - 1, Math.ceil(sy + sr + 1));
		for (let y = top; y <= bottom; y++) {
			const dy = y + .5 - sy;
			for (let x = left; x <= right; x++) {
				const dx = x + .5 - sx;
				const distance = Math.hypot(dx, dy);
				if (distance > sr + .5) continue;
				const coverage = Math.min(1, Math.max(0, sr + .5 - distance));
				const index = y * width + x;
				pixels[index] += (255 - pixels[index]) * coverage * alpha;
			}
		}
	}

	// Black Hole, ported from src/lib/sky/bodies.ts.
	const random = seededRandom(127);
	const radius = 234;

	for (let layer = 0; layer < 144; layer++) {
		const u = layer / 144;
		const orbit = 404 + 325 * u;
		const height = 258 + 150 * u;
		const disk = 39 + 82 * u;
		const band = .6 + .23 * Math.cos(28 * u) + .17 * Math.cos(119 * u);
		if (band < .32) continue;
		const alpha = (.5 + .5 * random()) * (1 - u ** 2) * band;
		mask.fill(0);
		for (let i = 0; i < 520; i++) {
			const a = Math.PI * random();
			const x = orbit * Math.cos(a);
			const y = disk * Math.sin(a);
			const jitter = (random() - .5) * (4 + u * 6);
			const size = (.8 + random() * 1.65) * (1 - .4 * x / orbit);
			const delta = height * height - x * x;
			const bend = Math.sqrt((delta + Math.hypot(delta, height * 68)) / 2);
			const back = Math.hypot(y * .72, bend * Math.sin(a) ** .25);
			dotToMask(x, -back + jitter, size);
			dotToMask(x, y + jitter, size);
		}
		applyMask(alpha);
	}

	for (let layer = 0; layer < 44; layer++) {
		const u = layer / 44;
		const r = radius + 13 + 68 * u;
		const alpha = (.5 + .5 * random()) * (1 - u) ** 1.5;
		mask.fill(0);
		for (let i = 0; i < 470; i++) {
			const a = random() * Math.PI;
			const x = Math.cos(a);
			const arc = Math.sin(a);
			const taper = Math.min(1, arc * 3);
			dotToMask(r * x * (1 + .26 * x ** 6), r * arc, (.8 + random() * 1.7) * (1 - .36 * x) * taper);
		}
		applyMask(alpha);
	}

	mask.fill(0);
	for (let i = 0; i < 330; i++) {
		const a = i * Math.PI * 2 / 330;
		dotToMask(radius * Math.cos(a), radius * Math.sin(a), 2.2 - 1.3 * Math.cos(a));
	}
	applyMask(1);

	return pixels;
}

function crc32(buffer) {
	let crc = 0xffffffff;
	for (const byte of buffer) {
		crc ^= byte;
		for (let i = 0; i < 8; i++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
	}
	return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
	const length = Buffer.alloc(4);
	length.writeUInt32BE(data.length, 0);
	const body = Buffer.concat([Buffer.from(type), data]);
	const crc = Buffer.alloc(4);
	crc.writeUInt32BE(crc32(body), 0);
	return Buffer.concat([length, body, crc]);
}

function grayscalePng(pixels) {
	const stride = width * 3 + 1;
	const raw = Buffer.alloc(stride * height);
	for (let y = 0; y < height; y++) {
		const row = y * stride;
		for (let x = 0; x < width; x++) {
			const value = Math.max(0, Math.min(255, Math.round(pixels[y * width + x])));
			const offset = row + 1 + x * 3;
			raw[offset] = value;
			raw[offset + 1] = value;
			raw[offset + 2] = value;
		}
	}
	const header = Buffer.alloc(13);
	header.writeUInt32BE(width, 0);
	header.writeUInt32BE(height, 4);
	header[8] = 8;
	header[9] = 2;
	const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
	return Buffer.concat([
		signature,
		pngChunk('IHDR', header),
		pngChunk('IDAT', deflateSync(raw, { level: 9 })),
		pngChunk('IEND', Buffer.alloc(0))
	]);
}

export async function generateSiteOg(outputDir) {
	const background = grayscalePng(scenePixels()).toString('base64');
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
		<image width="1200" height="630" href="data:image/png;base64,${background}"/>
		<text x="76.8" y="283" font-family="Michroma" font-size="57.96" fill="#fafafa" letter-spacing="-2.6">med-000.dev</text>
		<rect x="76.8" y="332" width="474.7" height="58" rx="29" fill="#ffffff" fill-opacity=".04" stroke="#ffffff" stroke-opacity=".267"/>
		<text x="97.8" y="366.5" font-family="Space Grotesk" font-size="16" fill="#bbb">/article</text>
		<g transform="translate(511.5 351) scale(.833333)" fill="none" stroke="#bbb" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
			<path d="M4 12h16m-7-7 7 7-7 7"/>
		</g>
		<g transform="translate(1059.7 579.6) scale(.791667)" fill="none" stroke="#8e8e8e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
			<path d="M4 12h16m-7-7 7 7-7 7"/>
		</g>
		<rect x="1090.7" y="583.1" width="1" height="12" fill="#ffffff" fill-opacity=".267"/>
		<g transform="translate(1107.2 583.1) scale(.75)" fill="#8e8e8e">
			<path d="M4 2h2.5v12H4zm5.5 0H12v12H9.5z"/>
		</g>
	</svg>`;
	const resvg = new Resvg(svg, {
		font: {
			fontFiles: [titleFont, bodyFont],
			loadSystemFonts: false,
			defaultFontFamily: 'Space Grotesk'
		}
	});
	await writeFile(join(outputDir, 'site-og.png'), resvg.render().asPng());
	console.log('Generated site-og.png');
}
