export function formatDate(date: string, includeRelative = false) {
  const currentDate = new Date();

  // A date-only string is a calendar day, not an instant: read and print it in UTC so the day
  // never shifts. A full timestamp is printed in the owner's time zone, the same on the server
  // and in the browser, so it cannot hydrate to a different day.
  const dateOnly = !date.includes('T');
  if (dateOnly) {
    date = `${date}T00:00:00Z`;
  }

  const targetDate = new Date(date);
  const yearsAgo = currentDate.getUTCFullYear() - targetDate.getUTCFullYear();
  const monthsAgo = currentDate.getUTCMonth() - targetDate.getUTCMonth();
  const daysAgo = currentDate.getUTCDate() - targetDate.getUTCDate();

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

  const fullDate = targetDate.toLocaleString('en-us', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: dateOnly ? 'UTC' : 'Asia/Jakarta',
  });

  if (!includeRelative) {
    return fullDate;
  }

  return `${fullDate} (${formattedDate})`;
}
