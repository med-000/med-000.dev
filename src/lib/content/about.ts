import { parseDocument } from './frontmatter.ts';

export type Profile = {
	title: string;
	affiliation: string;
	image: string;
	summary: string;
};

const files = import.meta.glob('/src/about/*.md', { eager: true, query: '?raw', import: 'default' }) as Record<string, string>;

const raw = files['/src/about/about.md'];
if (!raw) throw new Error('src/about/about.md is missing');
const { meta } = parseDocument('src/about/about.md', raw);
if (typeof meta?.title !== 'string' || typeof meta?.affiliation !== 'string' || typeof meta?.image !== 'string' || typeof meta?.summary !== 'string') {
	throw new Error('src/about/about.md needs title, affiliation, image and summary');
}

export const profile: Profile = {
	title: meta.title,
	affiliation: meta.affiliation,
	image: meta.image,
	summary: meta.summary
};
