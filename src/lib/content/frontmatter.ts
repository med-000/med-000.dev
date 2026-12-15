import YAML from 'yaml';

export function parseDocument(path: string, raw: string) {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
	if (!match) throw new Error(`${path} needs YAML frontmatter`);
	return { meta: YAML.parse(match[1]), body: raw.slice(match[0].length) };
}

export function readCollection(files: Record<string, string>) {
	return Object.entries(files).flatMap(([path, raw]) => {
		const slug = path.slice(path.lastIndexOf('/') + 1, -'.md'.length);
		if (slug.startsWith('_')) return [];
		return [{ path, slug, ...parseDocument(path, raw) }];
	});
}

export async function renderBody(entries: ReturnType<typeof readCollection>, slug: string) {
	const entry = entries.find(item => item.slug === slug);
	if (!entry) return null;
	const { renderMarkdown } = await import('./markdown.ts');
	return renderMarkdown(entry.body);
}
