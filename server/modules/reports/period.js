// The workshop runs on IST, the server may not. IST has no daylight saving.
const TIMEZONE = 'Asia/Kolkata';
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// Month and day may overflow or go negative, as with Date.UTC
const istMidnight = (year, month, day) => new Date(Date.UTC(year, month, day) - IST_OFFSET_MS);

const istDate = (now) => {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth(), day: shifted.getUTCDate() };
};

const startOfToday = (now = new Date()) => {
  const { year, month, day } = istDate(now);
  return istMidnight(year, month, day);
};

const daysAgo = (days, now = new Date()) => new Date(now.getTime() - days * DAY_MS);

// A date condition for the period, or undefined for all time
const dateRange = (period, now = new Date()) => {
  const { year, month } = istDate(now);
  const today = startOfToday(now);
  if (period === 'today') return { $gte: today };
  if (period === 'yesterday') return { $gte: daysAgo(1, today), $lt: today };
  if (period === 'week') return { $gte: daysAgo(7, now) };
  if (period === 'month') return { $gte: daysAgo(30, now) };
  if (period === 'lastMonth') return { $gte: istMidnight(year, month - 1, 1), $lt: istMidnight(year, month, 1) };
  if (period === 'year') return { $gte: istMidnight(year, 0, 1) };
  return undefined;
};

module.exports = { TIMEZONE, startOfToday, daysAgo, dateRange };
