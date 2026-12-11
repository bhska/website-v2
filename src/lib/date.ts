// The owner's time zone (Site Settings `person.location`). A constant here because this helper
// runs in client components too, and the time zone is part of how the site prints a date.
export const OWNER_TIME_ZONE = 'Asia/Jakarta';

// The calendar day of an instant in a zone, as [year, month, day].
const calendarDay = (date: Date, timeZone: string): [number, number, number] => {
  const [year, month, day] = date
    .toLocaleDateString('en-CA', { timeZone }) // YYYY-MM-DD
    .split('-')
    .map(Number);
  return [year as number, month as number, day as number];
};

export function formatDate(date: string, includeRelative = false) {
  // A date-only string is a calendar day, not an instant: read and print it in UTC so the day
  // never shifts. A full timestamp is printed in the owner's time zone, the same on the server
  // and in the browser, so it cannot hydrate to a different day.
  const dateOnly = !date.includes('T');
  const timeZone = dateOnly ? 'UTC' : OWNER_TIME_ZONE;
  const targetDate = new Date(dateOnly ? `${date}T00:00:00Z` : date);

  const fullDate = targetDate.toLocaleString('en-us', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone,
  });

  if (!includeRelative) {
    return fullDate;
  }

  // Today is the owner's today, so the label always agrees with the printed date.
  const [nowYear, nowMonth, nowDay] = calendarDay(new Date(), OWNER_TIME_ZONE);
  const [year, month, day] = calendarDay(targetDate, timeZone);
  const yearsAgo = nowYear - year;
  const monthsAgo = nowMonth - month;
  const daysAgo = nowDay - day;

  let formattedDate = '';

  if (yearsAgo > 0) {
    formattedDate = `${yearsAgo}y ago`;
  } else if (monthsAgo > 0) {
    formattedDate = `${monthsAgo}mo ago`;
  } else if (daysAgo > 0) {
    formattedDate = `${daysAgo}d ago`;
  } else {
    formattedDate = 'Today';
  }

  return `${fullDate} (${formattedDate})`;
}
