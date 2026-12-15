// GitHub renders the public calendar in weekday order. Restore chronological order.
export function parseCalendar(html: string) {
	const days = [...html.matchAll(/<td\b[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*data-level="([0-4])"/g)]
		.map(([, date, level]) => ({ date, level }))
		.sort((a, b) => a.date.localeCompare(b.date));
	if (days.length < 365 || days.length > 371) throw new Error('Unexpected GitHub calendar');
	return { start: days[0].date, levels: days.map(day => day.level).join('') };
}
