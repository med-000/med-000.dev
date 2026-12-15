const userAgent = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

function decodeEntities(value) {
	return value.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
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

export async function fetchOgImageUrl(href) {
	const page = await fetch(href, {
		headers: { 'user-agent': userAgent, accept: 'text/html' },
		signal: AbortSignal.timeout(15000)
	});
	if (!page.ok) throw new Error(`page responded ${page.status}`);
	const imageUrl = findOgImage(await page.text(), page.url);
	if (!imageUrl?.startsWith('https://')) throw new Error('no HTTPS preview image');
	return imageUrl;
}
