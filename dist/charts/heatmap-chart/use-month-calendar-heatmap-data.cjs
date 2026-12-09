let react = require("react");
const require_use_chart_formatting = require("../../providers/chart-context/hooks/use-chart-formatting.cjs");
const require_build_month_calendar_data = require("./build-month-calendar-data.cjs");
// src/charts/heatmap-chart/use-month-calendar-heatmap-data.ts
/**
* `buildMonthCalendarHeatmapData` with the locale taken from `GlobalChartsProvider`
* where the caller names none.
*
* @param valueByDay - Value per `yyyy-MM-dd`. Held by reference, so a caller that rebuilds it each render defeats the memo.
* @param range      - As for `buildMonthCalendarHeatmapData`.
* @param options    - As for `buildMonthCalendarHeatmapData`; `locale` wins over the provider.
* @return Columns and groups for `HeatmapChart`.
*/
const useMonthCalendarHeatmapData = (valueByDay, range, options = {}) => {
	const formatting = require_use_chart_formatting.useChartFormatting();
	const locale = options.locale ?? formatting.locale;
	const { weekStartsOn } = options;
	const { start, end } = range;
	return (0, react.useMemo)(() => require_build_month_calendar_data.buildMonthCalendarHeatmapData(valueByDay, {
		start,
		end
	}, {
		locale,
		weekStartsOn
	}), [
		valueByDay,
		start,
		end,
		locale,
		weekStartsOn
	]);
};
exports.useMonthCalendarHeatmapData = useMonthCalendarHeatmapData;

//# sourceMappingURL=use-month-calendar-heatmap-data.cjs.map