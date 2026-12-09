let date_fns = require("date-fns");
const require_date_formatting = require("../../../utils/date-formatting.cjs");
const require_date_parsing = require("../../../utils/date-parsing.cjs");
// src/charts/heatmap-chart/private/civil-day.ts
const DAY_MS = 864e5;
const KEY_OPTIONS = {
	calendar: "gregory",
	numberingSystem: "latn",
	year: "numeric",
	month: "2-digit",
	day: "2-digit"
};
const DATE_PREFIX = /^(\d{4})-(\d{2})-(\d{2})/;
/**
* Label formatters for UTC proxies, so both calendar layouts name a day alike.
*
* `gregory` keeps a locale whose default calendar is not Gregorian (fa-IR) from
* splitting one grid month across two names.
*
* @param locale - BCP 47 locale.
* @return Weekday, month and full-day formatters.
*/
const civilLabelFormatters = (locale) => {
	const formatting = {
		locale,
		timeZone: "UTC"
	};
	return {
		formatWeekday: require_date_formatting.createDateFormatter({
			weekday: "short",
			calendar: "gregory"
		}, formatting),
		formatMonth: require_date_formatting.createDateFormatter({
			month: "short",
			calendar: "gregory"
		}, formatting),
		formatMonthYear: require_date_formatting.createDateFormatter({
			month: "short",
			year: "numeric",
			calendar: "gregory"
		}, formatting),
		formatDay: require_date_formatting.createDateFormatter({
			weekday: "short",
			month: "short",
			day: "numeric",
			year: "numeric",
			calendar: "gregory"
		}, formatting)
	};
};
const pad = (value, length) => String(value).padStart(length, "0");
/**
* The day a UTC proxy stands for.
*
* @param date - UTC proxy.
* @return Its day key.
*/
const civilKey = (date) => `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1, 2)}-${pad(date.getUTCDate(), 2)}`;
/**
* A day key as a UTC-midnight proxy. UTC has no DST, so every step below is exactly
* `DAY_MS`.
*
* @param key - Day key.
* @return The proxy, or null when the key names no real day.
*/
const civilDate = (key) => {
	const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
	if (!match) return null;
	const date = /* @__PURE__ */ new Date(0);
	date.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
	date.setUTCHours(0, 0, 0, 0);
	return civilKey(date) === key ? date : null;
};
/**
* The day a written date names, ignoring any time and zone it carries.
*
* @param text - `yyyy-MM-dd`, optionally followed by a time.
* @return Its day key, or null.
*/
const writtenDayKey = (text) => {
	const match = DATE_PREFIX.exec(text);
	if (!match) return null;
	const key = `${match[1]}-${match[2]}-${match[3]}`;
	return civilDate(key) ? key : null;
};
/**
* Reads the day an instant falls on in a zone.
*
* @param timeZone - IANA zone name; absent leaves the runtime's own.
* @return Reader taking a `Date`, null for a day no key can hold.
*/
const instantDayReader = (timeZone) => {
	const formatter = new Intl.DateTimeFormat("en-US", {
		...KEY_OPTIONS,
		timeZone
	});
	return (date) => {
		const parts = formatter.formatToParts(date);
		const read = (type) => parts.find((part) => part.type === type)?.value ?? "";
		const key = `${pad(Number(read("year")), 4)}-${read("month")}-${read("day")}`;
		return civilDate(key) ? key : null;
	};
};
/**
* The day a series point belongs to.
*
* A `Date`, or a string carrying `Z` or an offset, is an instant read in the host's
* zone. Anything else is a wall clock the host wrote, so its date part is the day.
*
* @param point       - Series point.
* @param readInstant - Reader from `instantDayReader`.
* @return Its day key, or null when the point carries no usable date.
*/
const pointDayKey = (point, readInstant) => {
	if (point.date instanceof Date && !isNaN(point.date.getTime())) {
		const key = readInstant(point.date);
		if (key) return key;
	}
	const text = point.dateString;
	if (!text) return null;
	if (!require_date_parsing.hasTimezone(text)) return writtenDayKey(text);
	const parsed = (0, date_fns.parseISO)(text);
	return isNaN(parsed.getTime()) ? null : readInstant(parsed);
};
/**
* Steps a proxy by whole days.
*
* @param date - UTC proxy.
* @param days - Days to add; may be negative.
* @return The shifted proxy.
*/
const addCivilDays = (date, days) => new Date(date.getTime() + days * DAY_MS);
/**
* Rounds a proxy down to its week.
*
* @param date         - UTC proxy.
* @param weekStartsOn - 0 for Sunday, 1 for Monday.
* @return The proxy for that week's first day.
*/
const startOfCivilWeek = (date, weekStartsOn) => {
	const daysSinceWeekStart = (date.getUTCDay() - weekStartsOn + 7) % 7;
	return addCivilDays(date, -daysSinceWeekStart);
};
/**
* Counts the columns a span needs.
*
* @param from         - Earlier UTC proxy.
* @param to           - Later UTC proxy.
* @param weekStartsOn - 0 for Sunday, 1 for Monday.
* @return Columns needed to cover the span, inclusive.
*/
const civilWeekSpan = (from, to, weekStartsOn) => Math.floor((startOfCivilWeek(to, weekStartsOn).getTime() - startOfCivilWeek(from, weekStartsOn).getTime()) / (7 * DAY_MS)) + 1;
exports.addCivilDays = addCivilDays;
exports.civilDate = civilDate;
exports.civilKey = civilKey;
exports.civilLabelFormatters = civilLabelFormatters;
exports.civilWeekSpan = civilWeekSpan;
exports.instantDayReader = instantDayReader;
exports.pointDayKey = pointDayKey;
exports.startOfCivilWeek = startOfCivilWeek;
exports.writtenDayKey = writtenDayKey;

//# sourceMappingURL=civil-day.cjs.map