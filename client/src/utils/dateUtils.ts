/**
 * Local calendar date as YYYY-MM-DD — matches what `<input type="date">`
 * produces/expects. Deliberately not `toISOString().slice(0, 10)`, which is
 * UTC-based and would return tomorrow's date for users west of UTC in the
 * evening (or yesterday's for users east of UTC just after midnight).
 */
export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
