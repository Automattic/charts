const require_date_formatting = require("../../utils/date-formatting.cjs");
const require_warn_once = require("../../utils/warn-once.cjs");
const require_civil_day = require("./private/civil-day.cjs");
// src/charts/heatmap-chart/build-calendar-data.ts
/** Rows that get a weekday label (Mon, Wed, Fri with a Monday week start). */
const LABELLED_ROWS = [
	0,
	2,
	4
];
/**
* Resolve one grid bound: an unparseable or narrowing value falls back to the
* series' own bound, so the grid can only ever be widened.
*
* @param bound     - Requested bound as `yyyy-MM-dd`, if any.
* @param fallback  - The series' own bound on this side.
* @param direction - Which way the bound is allowed to move.
* @return The day key to draw to.
*/
const widenTo = (bound, fallback, direction) => {
	const key = bound ? require_civil_day.writtenDayKey(bound) : null;
	if (!key) {
		if (bound) require_warn_once.warnOnce(`heatmap:gridSpan:${bound}`, `gridSpan.${direction === "earlier" ? "start" : "end"} ${JSON.stringify(bound)} is not a \`yyyy-MM-dd\` day, so the grid is drawn over the series' own span.`);
		return fallback;
	}
	if (direction === "earlier") return key < fallback ? key : fallback;
	return key > fallback ? key : fallback;
};
/**
* Lay a day-bucketed series out as calendar columns.
*
* @param series  - Points to bucket.
* @param options - Grid shape, plus the locale and zone to read days in.
* @return Columns and row labels for `HeatmapChart`.
*/
const buildCalendarHeatmapData = (series, options = {}) => {
	const weekStartsOn = options.weekStartsOn ?? 1;
	const hideOutOfRangeDays = options.hideOutOfRangeDays ?? true;
	const { locale, timeZone } = require_date_formatting.sanitizeFormatting({
		locale: options.locale,
		timeZone: options.timeZone
	});
	const readInstant = require_civil_day.instantDayReader(timeZone);
	const valueByDay = /* @__PURE__ */ new Map();
	let minDayKey;
	let maxDayKey;
	for (const point of series) {
		const key = require_civil_day.pointDayKey(point, readInstant);
		if (!key) {
			const offending = point.dateString ?? (point.date && String(point.date));
			require_warn_once.warnOnce(`heatmap:unreadableDate:${offending}`, offending ? `${JSON.stringify(offending)} is not a day this can read, so its point is left out of the calendar. A \`dateString\` must start \`yyyy-MM-dd\`.` : "A point carries neither `date` nor `dateString`, so it is left out of the calendar.");
			continue;
		}
		valueByDay.set(key, point.value);
		if (!minDayKey || key < minDayKey) minDayKey = key;
		if (!maxDayKey || key > maxDayKey) maxDayKey = key;
	}
	if (!minDayKey || !maxDayKey) return {
		data: [],
		rowLabels: []
	};
	const requestedMinDayKey = widenTo(options.gridSpan?.start, minDayKey, "earlier");
	const gridMaxDayKey = widenTo(options.gridSpan?.end, maxDayKey, "later");
	const requestedMinDate = require_civil_day.civilDate(requestedMinDayKey);
	const gridMaxDate = require_civil_day.civilDate(gridMaxDayKey);
	const { formatWeekday, formatMonth, formatDay } = require_civil_day.civilLabelFormatters(locale);
	const gridStart = require_civil_day.startOfCivilWeek(requestedMinDate, weekStartsOn);
	const gridMinDayKey = requestedMinDayKey < minDayKey ? require_civil_day.civilKey(gridStart) : requestedMinDayKey;
	const weekCount = require_civil_day.civilWeekSpan(gridStart, gridMaxDate, weekStartsOn);
	const rowLabels = Array.from({ length: 7 }, (_, row) => LABELLED_ROWS.includes(row) ? formatWeekday(require_civil_day.addCivilDays(gridStart, row)) : "");
	const MIN_FIRST_MONTH_WEEKS = 2;
	const firstMonth = gridStart.getUTCMonth();
	let firstMonthWeeks = 0;
	while (firstMonthWeeks < weekCount && require_civil_day.addCivilDays(gridStart, firstMonthWeeks * 7).getUTCMonth() === firstMonth) firstMonthWeeks++;
	const showFirstMonthLabel = !(firstMonthWeeks < weekCount) || firstMonthWeeks >= MIN_FIRST_MONTH_WEEKS;
	const data = [];
	let previousMonth = -1;
	for (let week = 0; week < weekCount; week++) {
		const columnStart = require_civil_day.addCivilDays(gridStart, week * 7);
		const month = columnStart.getUTCMonth();
		const label = month !== previousMonth && (week !== 0 || showFirstMonthLabel) ? formatMonth(columnStart) : "";
		previousMonth = month;
		const cells = [];
		for (let row = 0; row < 7; row++) {
			const day = require_civil_day.addCivilDays(gridStart, week * 7 + row);
			const key = require_civil_day.civilKey(day);
			const cell = {
				label: formatDay(day),
				value: valueByDay.has(key) ? valueByDay.get(key) : null
			};
			if (key < gridMinDayKey || key > gridMaxDayKey) {
				if (hideOutOfRangeDays) cell.hidden = true;
			} else if (key < minDayKey || key > maxDayKey) cell.placeholder = true;
			cells.push(cell);
		}
		data.push({
			label,
			data: cells
		});
	}
	return {
		data,
		rowLabels
	};
};
exports.buildCalendarHeatmapData = buildCalendarHeatmapData;

//# sourceMappingURL=build-calendar-data.cjs.map