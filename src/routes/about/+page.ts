import { renderAbout } from '#lib/about.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async () => ({ html: await renderAbout() });
