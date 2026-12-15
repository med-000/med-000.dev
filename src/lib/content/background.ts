import { readCollection } from './frontmatter.ts';

export type BackgroundEntry = {
	slug: string;
	date: string;
	icon: string;
	tags: string[];
	title: string;
	summary: string;
};

const entries = readCollection(import.meta.glob('/src/background/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>);

export const background: BackgroundEntry[] = entries.map(({ path, slug, meta }) => {
	if (typeof meta?.title !== 'string' || typeof meta?.date !== 'string' || typeof meta?.summary !== 'string' || typeof meta?.icon !== 'string' || !Array.isArray(meta?.tags) || !meta.tags.every((tag: unknown) => typeof tag === 'string')) {
		throw new Error(`${path} needs title, date, summary, icon and tags`);
	}
	return { slug, date: meta.date, icon: meta.icon, tags: meta.tags, title: meta.title, summary: meta.summary };
}).sort((a, b) => b.date.localeCompare(a.date));
