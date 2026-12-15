import YAML from 'yaml';

export type BackgroundEntry = {
	slug: string;
	date: string;
	icon: string;
	tags: string[];
	title: string;
	summary: string;
};

const files = import.meta.glob('/src/background/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

export const background: BackgroundEntry[] = Object.entries(files).filter(([path]) => !path.split('/').at(-1)!.startsWith('_')).map(([path, raw]) => {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
	if (!match) throw new Error(`${path} needs YAML frontmatter`);
	const meta = YAML.parse(match[1]);
	if (typeof meta?.title !== 'string' || typeof meta?.date !== 'string' || typeof meta?.summary !== 'string' || typeof meta?.icon !== 'string' || !Array.isArray(meta?.tags) || !meta.tags.every((tag: unknown) => typeof tag === 'string')) {
		throw new Error(`${path} needs title, date, summary, icon and tags`);
	}
	const slug = path.split('/').at(-1)!.replace(/\.md$/, '');
	return { slug, date: meta.date, icon: meta.icon, tags: meta.tags, title: meta.title, summary: meta.summary };
}).sort((a, b) => b.date.localeCompare(a.date));
