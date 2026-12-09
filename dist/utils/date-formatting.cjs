const require_warn_once = require("./warn-once.cjs");
// src/utils/date-formatting.ts
const formatters = /* @__PURE__ */ new Map();
const getFormatter = (options, { locale, timeZone }) => {
	const key = `${locale ?? ""}|${timeZone ?? ""}|${JSON.stringify(options)}`;
	let formatter = formatters.get(key);
	if (!formatter) {
		formatter = new Intl.DateTimeFormat(locale, {
			...options,
			timeZone
		});
		formatters.set(key, formatter);
	}
	return formatter;
};
const isUsable = (formatting) => {
	try {
		Intl.DateTimeFormat(formatting.locale, { timeZone: formatting.timeZone });
		return true;
	} catch {
		return false;
	}
};
const toBcp47 = (locale) => locale?.replace(/_/g, "-");
/**
* Repairs a host locale for `Intl`, dropping either half it still cannot use.
*
* Every formatter below is built during render, so an unusable string would throw
* where React unmounts the whole host tree rather than one chart. WordPress hands
* out the likeliest one either way: `timezone_string` is `''` on a site set to a
* raw UTC offset, and has no repair.
*
* @param formatting - Locale and time zone as the host supplied them.
* @return The usable halves, each `undefined` where the host's value was not.
*/
const sanitizeFormatting = (formatting) => {
	const repaired = {
		...formatting,
		locale: toBcp47(formatting.locale)
	};
	if (isUsable(repaired)) return repaired;
	const locale = isUsable({ locale: repaired.locale }) ? repaired.locale : void 0;
	const timeZone = isUsable({ timeZone: repaired.timeZone }) ? repaired.timeZone : void 0;
	if (locale === void 0 && formatting.locale !== void 0) require_warn_once.warnOnce(`locale:${formatting.locale}`, `locale ${JSON.stringify(formatting.locale)} is not a BCP-47 tag Intl accepts, so dates render in the browser's locale.`);
	if (timeZone === void 0 && formatting.timeZone !== void 0) require_warn_once.warnOnce(`timeZone:${formatting.timeZone}`, `timeZone ${JSON.stringify(formatting.timeZone)} is not a zone Intl accepts, so dates render in the browser's zone. Pass an IANA name or a UTC offset such as "+05:30".`);
	return {
		locale,
		timeZone
	};
};
/**
* A date formatter bound to the host's locale and time zone.
*
* @param options    - Date-part options, as for `Intl.DateTimeFormat`.
* @param formatting - Host locale and time zone; either half absent leaves the runtime's own.
* @return Formatter taking a timestamp or a `Date`.
*/
const createDateFormatter = (options, formatting) => {
	return (value) => {
		if (!Number.isFinite(Number(value))) return new Date(Number(value)).toLocaleDateString();
		return getFormatter(options, formatting).format(value);
	};
};
const CLOCK_OPTIONS = {
	month: "numeric",
	hour: "numeric",
	hourCycle: "h23"
};
const NO_FIELDS = {
	month: NaN,
	hour: NaN
};
/**
* A clock reading calendar fields in the host's time zone.
*
* `Date`'s own getters read the browser's zone, so a chart viewed from another
* country anchors its ticks to the wrong midnights and the wrong January
* without this.
*
* @param timeZone - IANA zone name; absent leaves the runtime's own.
* @return Reader taking a `Date`.
*/
const createZonedClock = (timeZone) => {
	if (!timeZone) return (date) => ({
		month: date.getMonth() + 1,
		hour: date.getHours()
	});
	return (date) => {
		if (!Number.isFinite(Number(date))) return NO_FIELDS;
		const parts = getFormatter(CLOCK_OPTIONS, {
			locale: "en-US",
			timeZone
		}).formatToParts(date);
		const read = (type) => Number(parts.find((part) => part.type === type)?.value);
		return {
			month: read("month"),
			hour: read("hour")
		};
	};
};
exports.createDateFormatter = createDateFormatter;
exports.createZonedClock = createZonedClock;
exports.sanitizeFormatting = sanitizeFormatting;

//# sourceMappingURL=date-formatting.cjs.map