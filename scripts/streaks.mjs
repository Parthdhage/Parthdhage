// Days are sorted [date, contributionCount] pairs from the public GitHub calendar.
export function calculateStreaks(days) {
  let longest = 0, running = 0;
  for (const [, count] of days) {
    running = count > 0 ? running + 1 : 0;
    longest = Math.max(longest, running);
  }
  let index = days.length - 1, current = 0;
  // A day still in progress does not end a streak until yesterday was also empty.
  if (index >= 0 && days[index][1] === 0) index--;
  while (index >= 0 && days[index][1] > 0) { current++; index--; }
  return { current, longest };
}
