import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';

const fontFile = 'scripts/fonts/NotoSansJP-Bold.ttf';

const authorIcon = (await readFile('static/glasses.png')).toString('base64');

function escapeXml(value) {
	return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
}

function measureLine(line) {
	let width = 0;
	for (const char of line) width += /[\x00-\x7f]/.test(char) ? .58 : 1;
	return width;
}

function wrapTitle(title, limit = 16) {
	const lines = [''];
	let width = 0;
	for (const char of title) {
		const size = /[\x00-\x7f]/.test(char) ? .58 : 1;
		if (width + size > limit && lines.at(-1)) {
			lines.push('');
			width = 0;
		}
		lines[lines.length - 1] += char;
		width += size;
	}
	return lines;
}

export async function generateCover(outputDir, { slug, title, date, author }) {
	let lines = wrapTitle(title);
	const longTitle = lines.length > 3;
	if (longTitle) lines = wrapTitle(title, 22);
	if (lines.length > 3) throw new Error(`${slug} title is too long for the cover`);
	const size = longTitle ? 46 : lines.length === 3 ? 64 : Math.min(78, Math.floor(1016 / Math.max(...lines.map(measureLine))));
	const lineHeight = size * 1.38;
	const titleSvg = lines.map((line, index) => `<text x="88" y="${215 + index * lineHeight}" font-size="${size}" fill="#111">${escapeXml(line)}</text>`).join('');
	const authorAvatar = authorIcon
		? `<defs><clipPath id="author-icon"><circle cx="116" cy="524" r="28"/></clipPath></defs>
		<image x="88" y="496" width="56" height="56" href="data:image/png;base64,${authorIcon}" clip-path="url(#author-icon)"/>`
		: '';
	const authorX = authorIcon ? 161 : 88;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
		<defs>
			<linearGradient id="cover-frame" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#2a2a2a"/>
				<stop offset=".52" stop-color="#191919"/>
				<stop offset="1" stop-color="#0d0d0d"/>
			</linearGradient>
			<radialGradient id="cover-sheen" cx="88%" cy="0%" r="72%">
				<stop offset="0" stop-color="#ffffff" stop-opacity=".1"/>
				<stop offset=".45" stop-color="#ffffff" stop-opacity=".025"/>
				<stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
			</radialGradient>
		</defs>
		<rect width="1200" height="630" rx="28" fill="#0b0b0b"/>
		<rect width="1200" height="630" rx="28" fill="url(#cover-frame)"/>
		<rect width="1200" height="630" rx="28" fill="url(#cover-sheen)"/>
		<rect x="34" y="34" width="1132" height="562" rx="12" fill="#fafaf8"/>
		<rect x="35.5" y="35.5" width="1129" height="559" rx="10.5" fill="none" stroke="#111111" stroke-opacity=".08" stroke-width="2"/>
		<path d="M88 82h48" stroke="#242424" stroke-width="5"/>
		<text x="153" y="91" font-family="Noto Sans JP" font-size="23" fill="#606060" letter-spacing="2">${escapeXml(date.replaceAll('-', '.'))}</text>
		<g font-family="Noto Sans JP">${titleSvg}</g>
		${authorAvatar}
		<g font-family="Noto Sans JP"><text x="${authorX}" y="543" font-size="40" fill="#3b3b3b">${escapeXml(author)}</text><text x="1112" y="543" text-anchor="end" font-size="40" fill="#111">med-000.dev</text></g>
	</svg>`;
	const png = new Resvg(svg, { font: { fontFiles: [fontFile], loadSystemFonts: false, defaultFontFamily: 'Noto Sans JP' } }).render().asPng();
	await writeFile(join(outputDir, `${slug}.png`), png);
	console.log(`Generated ${slug}.png`);
}
