import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const boldFont = 'scripts/fonts/NotoSansJP-Bold.ttf';
const regularFont = 'scripts/fonts/NotoSansJP.ttf';

function escapeXml(value) {
	return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
}

function seededRandom(seed) {
	let value = seed;
	return () => (value = value * 16807 % 2147483647) / 2147483647;
}

function stars() {
	const random = seededRandom(1904);
	const dots = [];
	for (let i = 0; i < 120; i++) {
		const size = random() ** 3.2;
		const x = (random() * 1200).toFixed(1);
		const y = (random() * 630).toFixed(1);
		const r = (.55 + size * 1.35).toFixed(2);
		const opacity = (.16 + size * .52).toFixed(2);
		dots.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="#fafafa" opacity="${opacity}"/>`);
	}
	return dots.join('');
}

function dottedMoon() {
	const dots = [];
	const cx = 925;
	const cy = 304;
	const radius = 156;
	const spacing = 13;
	for (let y = cy - radius; y <= cy + radius; y += spacing) {
		const row = Math.round((y - (cy - radius)) / spacing);
		const offset = row % 2 === 0 ? 0 : spacing / 2;
		for (let x = cx - radius + offset; x <= cx + radius; x += spacing) {
			const dx = (x - cx) / radius;
			const dy = (y - cy) / radius;
			const distance = Math.hypot(dx, dy);
			if (distance > .97) continue;
			const light = Math.max(0, Math.min(1, .62 - dx * .28 - dy * .34 + (1 - distance) * .45));
			if (light < .12) continue;
			const r = (1.25 + light * 1.55).toFixed(2);
			const opacity = (.14 + light * .72).toFixed(2);
			dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="#fafafa" opacity="${opacity}"/>`);
		}
	}
	return dots.join('');
}

function navGroup(y, labels) {
	let x = 88;
	return labels.map(label => {
		const width = 56 + label.length * 12;
		const pill = `<g>
			<rect x="${x}" y="${y}" width="${width}" height="46" rx="23" fill="#fafafa" fill-opacity=".06" stroke="#fafafa" stroke-opacity=".2"/>
			<text x="${x + width / 2}" y="${y + 30}" text-anchor="middle" font-size="19" font-weight="400" fill="#d8d8d8">${escapeXml(label)}</text>
		</g>`;
		x += width + 12;
		return pill;
	}).join('');
}

export async function generateSiteOg(outputDir) {
	const glasses = (await readFile('static/glasses.png')).toString('base64');
	const pills = navGroup(480, ['About', 'Work', 'Background', 'Article']);
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
		<defs>
			<radialGradient id="site-glow" cx="77%" cy="45%" r="55%">
				<stop offset="0" stop-color="#ffffff" stop-opacity=".13"/>
				<stop offset=".55" stop-color="#ffffff" stop-opacity=".035"/>
				<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
			</radialGradient>
			<linearGradient id="site-fade" x1="0" y1="0" x2="1" y2="0">
				<stop offset=".48" stop-color="#050505" stop-opacity="0"/>
				<stop offset=".78" stop-color="#050505" stop-opacity=".58"/>
				<stop offset="1" stop-color="#050505" stop-opacity=".92"/>
			</linearGradient>
			<clipPath id="site-badge"><circle cx="114" cy="116" r="37"/></clipPath>
		</defs>
		<rect width="1200" height="630" fill="#050505"/>
		<rect width="1200" height="630" fill="url(#site-glow)"/>
		${stars()}
		<g fill="none" stroke="#fafafa">
			<ellipse cx="925" cy="304" rx="226" ry="64" transform="rotate(-24 925 304)" stroke-opacity=".16"/>
			<ellipse cx="925" cy="304" rx="270" ry="82" transform="rotate(-24 925 304)" stroke-opacity=".08"/>
			<circle cx="925" cy="304" r="176" stroke-opacity=".1"/>
		</g>
		${dottedMoon()}
		<circle cx="1124" cy="178" r="5" fill="#fafafa" opacity=".85"/>
		<circle cx="1124" cy="178" r="13" fill="none" stroke="#fafafa" stroke-opacity=".22"/>
		<rect width="1200" height="630" fill="url(#site-fade)"/>
		<circle cx="114" cy="116" r="37" fill="#fafaf8"/>
		<image x="78" y="80" width="72" height="72" href="data:image/png;base64,${glasses}" clip-path="url(#site-badge)"/>
		<text x="166" y="124" font-family="Noto Sans JP" font-size="20" font-weight="700" fill="#a7a7a3" letter-spacing="4.5">RIKI MAEDA / PORTFOLIO</text>
		<text x="82" y="296" font-family="Noto Sans JP" font-size="112" font-weight="700" fill="#fafafa" letter-spacing="-3">med-000.dev</text>
		<text x="88" y="374" font-family="Noto Sans JP" font-size="29" font-weight="400" fill="#b9b9b4">つくったものと、書いたことをまとめる場所。</text>
		${pills}
		<text x="88" y="583" font-family="Noto Sans JP" font-size="19" font-weight="400" fill="#6f6f6b" letter-spacing="1.6">PORTFOLIO · ARTICLES · BACKGROUND</text>
	</svg>`;
	const resvg = new Resvg(svg, {
		font: {
			fontFiles: [boldFont, regularFont],
			loadSystemFonts: false,
			defaultFontFamily: 'Noto Sans JP'
		}
	});
	await writeFile(join(outputDir, 'site-og.png'), resvg.render().asPng());
	console.log('Generated site-og.png');
}
