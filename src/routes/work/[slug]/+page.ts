import { error } from '@sveltejs/kit';
import { works, renderWork } from '#lib/content/works.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params }) => {
	const work = works.find(item => item.slug === params.slug);
	if (!work) error(404, '作品が見つかりません');
	return { work: { ...work, html: await renderWork(work.slug) ?? '' } };
};
