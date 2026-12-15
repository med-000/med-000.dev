import YAML from 'yaml';
import { articleImages } from './article-images';

export type Post = {
	slug: string;
	title: string;
	date: string;
	time: string;
	summary: string;
	tags: string[];
	image: string;
	cover: string;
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
	if (meta.time !== undefined && (typeof meta.time !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(meta.time))) {
		throw new Error(`${path} time must be HH:MM:SS`);
	}
	if (meta.href !== undefined && (typeof meta.href !== 'string' || !/^https?:\/\//.test(meta.href))) {
		throw new Error(`${path} href must be an external URL`);
	}
	if (meta.tags !== undefined && (!Array.isArray(meta.tags) || !meta.tags.every((tag: unknown) => typeof tag === 'string'))) {
		throw new Error(`${path} tags must be a list of strings`);
	}
	const external = typeof meta.href === 'string';
	const slug = path.split('/').at(-1)!.replace(/\.md$/, '');
	const cover = `/generated/covers/${slug}.png`;
	return {
		slug,
		title: meta.title,
		date: meta.date,
		time: meta.time ?? '00:00:00',
		summary: meta.summary,
		tags: meta.tags ?? [],
		image: typeof meta.image === 'string' ? meta.image : (external ? articleImages[slug] : undefined) ?? cover,
		cover,
		href: meta.href ?? `/article/${slug}`
	};
}).sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

export async function renderPost(slug: string) {
	const raw = files[`/src/article/${slug}.md`];
	if (!raw) return null;
	const match = raw.match(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/);
	if (!match) return null;
	const { renderMarkdown } = await import('./markdown');
	return renderMarkdown(raw.slice(match[0].length));
}
