import { sanitizeFormatting } from "../../utils/date-formatting.js";
import { warnOnce } from "../../utils/warn-once.js";
import { addCivilDays, civilDate, civilKey, civilLabelFormatters, startOfCivilWeek } from "./private/civil-day.js";
import { isPresent } from "./private/use-heatmap-colors.js";
// src/charts/heatmap-chart/build-month-calendar-data.ts
/** Week rows per month, fixed so every month block is the same height. */
const MONTH_ROWS = 6;
const DAYS_PER_WEEK = 7;
const startOfCivilMonth = (date) => {
	const first = new Date(date.getTime());
	first.setUTCDate(1);
	return first;
};
const startOfNextCivilMonth = (date) => {
	const next = startOfCivilMonth(date);
	next.setUTCMonth(next.getUTCMonth() + 1);
	return next;
};
/**
* Lay a day-keyed map out as one month calendar per month, weekdays across and
* weeks down, for `HeatmapChart` with `columnGroups`.
*
* @param valueByDay - Value per `yyyy-MM-dd`. A missing day is `null`.
* @param range      - The measured days; every month from `start`'s through `end`'s is drawn.
* @param options    - Week start and label locale.
* @return Columns and one group per month; empty for an invalid or reversed range.
*/
const buildMonthCalendarHeatmapData = (valueByDay, range, options = {}) => {
	const start = civilDate(range.start);
	const end = civilDate(range.end);
	if (!start || !end || start.getTime() > end.getTime()) {
		warnOnce(`heatmap:monthRange:${range.start}:${range.end}`, `range ${JSON.stringify(range)} must be two \`yyyy-MM-dd\` days with start on or before end, so the calendar is empty.`);
		return {
			data: [],
			columnGroups: []
		};
	}
	const startKey = civilKey(start);
	const endKey = civilKey(end);
	const weekStartsOn = options.weekStartsOn ?? 1;
	const { locale } = sanitizeFormatting({ locale: options.locale });
	for (const key of Object.keys(valueByDay)) if (!civilDate(key)) warnOnce(`heatmap:monthKey:${key}`, `${JSON.stringify(key)} is not a \`yyyy-MM-dd\` day, so its value is left out of the calendar.`);
	const readValue = (key) => {
		const value = valueByDay[key];
		return isPresent(value) ? value : null;
	};
	const { formatMonth, formatMonthYear, formatDay } = civilLabelFormatters(locale);
	const data = [];
	const columnGroups = [];
	const lastMonthStart = startOfCivilMonth(end);
	const formatGroup = (lastMonthStart.getUTCFullYear() - start.getUTCFullYear()) * 12 + lastMonthStart.getUTCMonth() - start.getUTCMonth() + 1 > 12 ? formatMonthYear : formatMonth;
	for (let monthStart = startOfCivilMonth(start); monthStart.getTime() <= lastMonthStart.getTime(); monthStart = startOfNextCivilMonth(monthStart)) {
		const monthStartKey = civilKey(monthStart);
		const monthEndKey = civilKey(addCivilDays(startOfNextCivilMonth(monthStart), -1));
		const gridStart = startOfCivilWeek(monthStart, weekStartsOn);
		for (let weekday = 0; weekday < DAYS_PER_WEEK; weekday++) {
			const cells = [];
			for (let week = 0; week < MONTH_ROWS; week++) {
				const day = addCivilDays(gridStart, week * DAYS_PER_WEEK + weekday);
				const key = civilKey(day);
				if (key < monthStartKey || key > monthEndKey) cells.push({
					value: null,
					hidden: true
				});
				else if (key < startKey || key > endKey) cells.push({
					label: formatDay(day),
					value: null,
					placeholder: true
				});
				else cells.push({
					label: formatDay(day),
					value: readValue(key)
				});
			}
			data.push({ data: cells });
		}
		columnGroups.push({
			label: formatGroup(monthStart),
			span: DAYS_PER_WEEK
		});
	}
	return {
		data,
		columnGroups
	};
};
export { buildMonthCalendarHeatmapData };

//# sourceMappingURL=build-month-calendar-data.js.map