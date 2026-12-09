// Tết season (DESIGN.md "The menu"): 7 days before to 14 days after the first day of
// the lunar year, counted in Vietnam's calendar days. Pure, so it's unit-tested
// (tet.test.mjs) and takes the date table as an argument.

const DAY = 86_400_000;
/** Vietnam is UTC+7 all year (no daylight saving). */
const VIETNAM_OFFSET = 7 * 3_600_000;
export const TET_SEASON = { before: 7, after: 14 } as const;

/** `tetDates` are "YYYY-MM-DD" in Vietnam's calendar; both ends of the season count. */
export function inTetSeason(now: Date, tetDates: readonly string[]): boolean {
  const today = Math.floor((now.getTime() + VIETNAM_OFFSET) / DAY);
  return tetDates.some((date) => {
    const diff = today - Date.parse(date) / DAY; // date-only ISO strings parse as UTC midnight
    return diff >= -TET_SEASON.before && diff <= TET_SEASON.after;
  });
}
