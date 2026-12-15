import { json } from '@sveltejs/kit';
import { parseCalendar } from '#lib/contributions/calendar.ts';

export async function GET() {
	try {
		const response = await fetch('https://github.com/users/med-000/contributions', {
			headers: { 'User-Agent': 'med-000.dev' },
			signal: AbortSignal.timeout(5000)
		});
		if (response.ok) {
			return json(parseCalendar(await response.text()), {
				headers: { 'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400' }
			});
		}
	} catch {
		// The page keeps its bundled calendar during GitHub outages.
	}
	return new Response(null, { status: 503 });
}
