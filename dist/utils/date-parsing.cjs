let _date_fns_tz = require("@date-fns/tz");
let date_fns = require("date-fns");
const require_warn_once = require("./warn-once.cjs");
// src/utils/date-parsing.ts
/**
* @file Date parsing: a naive string is dated in a supplied IANA zone, or the runtime's own
*
* A string carrying an offset is already an instant and parses the same everywhere. A string
* without one is only a wall-clock reading, so it means nothing until a zone is named. See
* `parseAsLocalDate` for the supported formats.
*
* Note: this specifically avoids date-fns's default of parsing `YYYY-MM-DD` as a UTC date.
*/
/**
* Checks if a date string contains timezone information
*
* The minutes are optional because ISO 8601 allows a bare `±hh`, which `parseISO` reads.
*
* @param {string} dateString - The date string to check for timezone information
* @return {boolean} True if the date string contains timezone information, false otherwise
*/
const hasTimezone = (dateString) => {
	const tIndex = dateString.indexOf("T");
	if (tIndex === -1) return false;
	if (dateString.endsWith("Z")) return true;
	return /[+-]\d{2}(?::?\d{2})?$/.test(dateString.slice(tIndex + 1));
};
const NAIVE = /^(\d{1,4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{1,2})(?::(\d{1,2})(?:\.(\d{1,3}))?)?)?$/;
const asUtcMs = ([, ...fields]) => {
	const [year, month, day, hour, minute, second, ms] = fields.map((field) => Number(field ?? 0));
	const date = /* @__PURE__ */ new Date(0);
	date.setUTCFullYear(year, month - 1, day);
	date.setUTCHours(hour, minute, second, ms);
	return date.getTime();
};
/**
* The instant a wall-clock reading names in a given zone.
*
* A reading a spring-forward gap deleted moves forward past the gap, and one a fall-back
* repeated resolves to a single instant. Neither is configurable: see CHARTS-268.
*
* @param wallClock - The reading, as the milliseconds it would be if it were UTC.
* @param timeZone  - IANA zone the reading is dated in.
* @return The instant, or `null` where `timeZone` is not a zone Intl accepts.
*/
const wallClockToInstant = (wallClock, timeZone) => {
	const first = (0, _date_fns_tz.tzOffset)(timeZone, new Date(wallClock));
	if (Number.isNaN(first)) {
		require_warn_once.warnOnce(`parse:timeZone:${timeZone}`, `timeZone ${JSON.stringify(timeZone)} is not a zone Intl accepts, so dates are read in the browser's zone. Pass an IANA name or a UTC offset such as "+05:30".`);
		return null;
	}
	const guess = wallClock - first * 6e4;
	const second = (0, _date_fns_tz.tzOffset)(timeZone, new Date(guess));
	if (first === second) return new Date(guess);
	const corrected = wallClock - second * 6e4;
	const third = (0, _date_fns_tz.tzOffset)(timeZone, new Date(corrected));
	if (second === third) return new Date(corrected);
	return /* @__PURE__ */ new Date(wallClock - Math.min(second, third) * 6e4);
};
/**
* Parses any supported date string format into an instant, dated in `timeZone` or the runtime's own
*
* Uses date-fns for robust parsing and validation. A string carrying timezone info
* is already an instant and is returned as one, whatever `timeZone` says. A string
* without it is a wall-clock reading, dated in `timeZone` when one is supplied and
* in the runtime's own zone when none is.
*
* A wall clock a DST gap deleted is moved forward past the gap; one a fall-back repeated
* resolves to a single instant. Neither policy is selectable. A zone `Intl` rejects falls
* back to the runtime's own, and warns once outside production.
*
* @param {string} dateString - The date string to parse into a date
* @param {string} [timeZone] - IANA zone a naive string is read in; the runtime's own when absent, and ignored by a string that carries its own offset
* @return {Date} A Date object representing the parsed instant, or an invalid Date if parsing fails
*/
const parseAsLocalDate = (dateString, timeZone) => {
	const trimmedString = dateString.trim();
	if (hasTimezone(trimmedString)) {
		const isoDate = (0, date_fns.parseISO)(trimmedString);
		if (!(0, date_fns.isValid)(isoDate)) return /* @__PURE__ */ new Date(NaN);
		return isoDate;
	}
	for (const format of [
		"yyyy-MM-dd",
		"yyyy-MM-dd HH:mm:ss",
		"yyyy-MM-dd HH:mm",
		"yyyy-MM-dd'T'HH:mm:ss",
		"yyyy-MM-dd'T'HH:mm:ss.SSS",
		"yyyy-MM-dd'T'HH:mm"
	]) {
		const result = (0, date_fns.parse)(trimmedString, format, /* @__PURE__ */ new Date());
		if (!(0, date_fns.isValid)(result)) continue;
		if (!timeZone) return result;
		const fields = NAIVE.exec(trimmedString);
		return (fields && wallClockToInstant(asUtcMs(fields), timeZone)) ?? result;
	}
	return /* @__PURE__ */ new Date(NaN);
};
exports.hasTimezone = hasTimezone;
exports.parseAsLocalDate = parseAsLocalDate;

//# sourceMappingURL=date-parsing.cjs.map