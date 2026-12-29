export function parseCalendar(calendar, minDays = 360) {
  const dates = new Map([...calendar.matchAll(/data-date="(\d{4}-\d{2}-\d{2})" id="([^"]+)"/g)]
    .map(([, date, id]) => [id, date]));
  const counts = [...calendar.matchAll(/<tool-tip[^>]+for="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on/g)]
    .filter(([, id]) => dates.has(id))
    .map(([, id, number]) => [dates.get(id), number === 'No' ? 0 : Number(number.replaceAll(',', ''))])
    .sort(([first], [second]) => first.localeCompare(second));
  if (counts.length < minDays) throw new Error('GitHub contribution calendar was incomplete');
  if (new Set(counts.map(([date]) => date)).size !== counts.length) throw new Error('Duplicate calendar dates');
  for (let index = 1; index < counts.length; index++) {
    if (Date.parse(counts[index][0]) - Date.parse(counts[index-1][0]) !== 86400000)
      throw new Error('GitHub calendar has missing dates');
  }
  return counts;
}
