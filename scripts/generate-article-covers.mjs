import { access, readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import YAML from 'yaml';

const sourceDir = 'src/article';
const outputDir = 'static/previews/articles';
const manifestFile = 'src/lib/article-images.ts';
const fontFile = 'scripts/fonts/NotoSansJP-Bold.ttf';
const r2BaseUrl = (process.env.PUBLIC_R2_BASE_URL ?? '').trim().replace(/\/+$/, '');
const userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const imageExtensions = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/svg+xml': 'svg', 'image/avif': 'avif' };

async function loadAuthorIcon() {
	try {
		return (await readFile('static/my_glass_icon_small.png')).toString('base64');
	} catch {
		if (!r2BaseUrl) return null;
		try {
			const response = await fetchWithTimeout(`${r2BaseUrl}/my_glass_icon_small.png`);
			if (!response.ok) return null;
			return Buffer.from(await response.arrayBuffer()).toString('base64');
		} catch {
			return null;
		}
	}
}

const authorIcon = await loadAuthorIcon();

function escapeXml(value) {
	return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
}

function decodeEntities(value) {
	return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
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

async function fetchWithTimeout(url, options = {}) {
	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 15000);
	try {
		return await fetch(url, { ...options, signal: controller.signal });
	} finally {
		clearTimeout(timer);
	}
}

// Read og:image in priority order so secure URLs win over plain ones.
function findOgImage(html, base) {
	const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
	for (const key of ['og:image:secure_url', 'og:image', 'twitter:image:src', 'twitter:image']) {
		for (const tag of tags) {
			const property = tag.match(/(?:property|name)\s*=\s*["']([^"']+)["']/i)?.[1]?.toLowerCase();
			if (property !== key) continue;
			const content = tag.match(/content\s*=\s*["']([^"']+)["']/i)?.[1];
			if (content) return new URL(decodeEntities(content), base).href;
		}
	}
	return null;
}

async function downloadOgImage(href, slug) {
	const page = await fetchWithTimeout(href, { headers: { 'user-agent': userAgent, accept: 'text/html' } });
	if (!page.ok) throw new Error(`page responded ${page.status}`);
	const imageUrl = findOgImage(await page.text(), href);
	if (!imageUrl) throw new Error('no og:image');
	const image = await fetchWithTimeout(imageUrl, { headers: { 'user-agent': userAgent, accept: 'image/*' } });
	if (!image.ok) throw new Error(`image responded ${image.status}`);
	const type = image.headers.get('content-type')?.split(';')[0].trim().toLowerCase() ?? '';
	const urlExtension = new URL(imageUrl).pathname.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase().replace('jpeg', 'jpg');
	const extension = imageExtensions[type] ?? (['png', 'jpg', 'webp', 'gif', 'svg', 'avif'].includes(urlExtension) ? urlExtension : 'jpg');
	const bytes = Buffer.from(await image.arrayBuffer());
	if (bytes.length < 1000) throw new Error('image is too small');
	await writeFile(join(outputDir, `${slug}.${extension}`), bytes);
	return `/previews/articles/${slug}.${extension}`;
}

async function exists(file) {
	try {
		await access(file);
		return true;
	} catch {
		return false;
	}
}

async function generateCover({ slug, title, date, author }) {
	const lines = wrapTitle(title);
	if (lines.length > 3) throw new Error(`${slug} title is too long for the cover`);
	const size = lines.length === 3 ? 64 : 78;
	const lineHeight = size * 1.38;
	const titleSvg = lines.map((line, index) => `<text x="88" y="${215 + index * lineHeight}" font-size="${size}" fill="#111">${escapeXml(line)}</text>`).join('');
	const authorAvatar = authorIcon
		? `<defs><clipPath id="author-icon"><circle cx="116" cy="524" r="28"/></clipPath></defs>
		<image x="88" y="496" width="56" height="56" href="data:image/png;base64,${authorIcon}" clip-path="url(#author-icon)"/>`
		: '';
	const authorX = authorIcon ? 161 : 88;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
		<rect width="1200" height="630" rx="28" fill="#242424"/>
		<rect x="34" y="34" width="1132" height="562" rx="12" fill="#fafaf8"/>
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

await mkdir(outputDir, { recursive: true });
let previousImages = {};
try {
	const previous = await readFile(manifestFile, 'utf8');
	previousImages = JSON.parse(previous.slice(previous.indexOf('{'), previous.lastIndexOf('}') + 1));
} catch {
	// The manifest is generated, so a missing or stale file is fine.
}
const articleImages = {};
for (const filename of (await readdir(sourceDir)).filter(name => name.endsWith('.md') && !name.startsWith('_'))) {
	const slug = basename(filename, '.md');
	const text = await readFile(join(sourceDir, filename), 'utf8');
	const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
	if (!match) throw new Error(`${filename} needs YAML frontmatter`);
	const meta = YAML.parse(match[1]);
	const { title, date, author = 'Riki Maeda', href, image } = meta;
	if (typeof title !== 'string' || typeof date !== 'string') throw new Error(`${filename} needs title and date`);
	if (typeof author !== 'string') throw new Error(`${filename} author must be text`);
	const external = typeof href === 'string' && /^https?:\/\//.test(href);

	if (external) {
		if (typeof image === 'string') continue;
		// Reuse the downloaded preview so repeated dev/build runs stay offline-safe.
		const previousImage = previousImages[slug];
		if (previousImage && await exists(join('static', previousImage))) {
			articleImages[slug] = previousImage;
			console.log(`Reused ${previousImage} for ${slug}`);
			continue;
		}
		try {
			articleImages[slug] = await downloadOgImage(href, slug);
			console.log(`Fetched og:image for ${slug}`);
			continue;
		} catch (error) {
			console.warn(`Could not fetch og:image for ${slug}: ${error.message}`);
		}
	}

	await generateCover({ slug, title, date, author });
}

const sorted = Object.fromEntries(Object.entries(articleImages).sort(([a], [b]) => a.localeCompare(b)));
await writeFile(manifestFile, `// Generated by scripts/generate-article-covers.mjs\nexport const articleImages: Record<string, string> = ${JSON.stringify(sorted, null, '\t')};\n`);
