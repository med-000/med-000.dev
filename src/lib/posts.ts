import YAML from 'yaml';
import { articleImages } from './article-images';

export type Post = {
	slug: string;
	title: string;
	date: string;
	summary: string;
	tags: string[];
	image: string;
	href: string;
};

const files = import.meta.glob('/src/article/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

export const posts: Post[] = Object.entries(files).filter(([path]) => !path.split('/').at(-1)!.startsWith('_')).map(([path, raw]) => {
	const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
	if (!match) throw new Error(`${path} needs YAML frontmatter`);
	const meta = YAML.parse(match[1]);
	if (typeof meta?.title !== 'string' || typeof meta?.date !== 'string' || typeof meta?.summary !== 'string') {
		throw new Error(`${path} needs title, date and summary`);
	}
	if (meta.href !== undefined && (typeof meta.href !== 'string' || !/^https?:\/\//.test(meta.href))) {
		throw new Error(`${path} href must be an external URL`);
	}
	if (meta.tags !== undefined && (!Array.isArray(meta.tags) || !meta.tags.every((tag: unknown) => typeof tag === 'string'))) {
		throw new Error(`${path} tags must be a list of strings`);
	}
	const external = typeof meta.href === 'string';
	const slug = path.split('/').at(-1)!.replace(/\.md$/, '');
	return {
		slug,
		title: meta.title,
		date: meta.date,
		summary: meta.summary,
		tags: meta.tags ?? [],
		image: typeof meta.image === 'string' ? meta.image : (external ? articleImages[slug] : undefined) ?? `/previews/articles/${slug}.png`,
		href: meta.href ?? `/article/${slug}`
	};
}).sort((a, b) => b.date.localeCompare(a.date));

export async function renderPost(slug: string) {
	const raw = files[`/src/article/${slug}.md`];
	if (!raw) return null;
	const match = raw.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
	if (!match) return null;
	const { marked } = await import('marked');
	return marked.parse(raw.slice(match[0].length), { async: false });
}
