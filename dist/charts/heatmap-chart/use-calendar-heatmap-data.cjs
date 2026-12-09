let react = require("react");
const require_use_chart_formatting = require("../../providers/chart-context/hooks/use-chart-formatting.cjs");
const require_build_calendar_data = require("./build-calendar-data.cjs");
// src/charts/heatmap-chart/use-calendar-heatmap-data.ts
/**
* `buildCalendarHeatmapData` with the locale and zone taken from
* `GlobalChartsProvider` where the caller names neither.
*
* @param series  - Points to bucket. Held by reference, so a caller that rebuilds it each render defeats the memo.
* @param options - As for `buildCalendarHeatmapData`; `locale` and `timeZone` win over the provider.
* @return Columns and row labels for `HeatmapChart`.
*/
const useCalendarHeatmapData = (series, options = {}) => {
	const formatting = require_use_chart_formatting.useChartFormatting();
	const locale = options.locale ?? formatting.locale;
	const timeZone = options.timeZone ?? formatting.timeZone;
	const { weekStartsOn, hideOutOfRangeDays } = options;
	const gridStart = options.gridSpan?.start;
	const gridEnd = options.gridSpan?.end;
	return (0, react.useMemo)(() => require_build_calendar_data.buildCalendarHeatmapData(series, {
		locale,
		timeZone,
		weekStartsOn,
		hideOutOfRangeDays,
		gridSpan: {
			start: gridStart,
			end: gridEnd
		}
	}), [
		series,
		locale,
		timeZone,
		weekStartsOn,
		hideOutOfRangeDays,
		gridStart,
		gridEnd
	]);
};
exports.useCalendarHeatmapData = useCalendarHeatmapData;

//# sourceMappingURL=use-calendar-heatmap-data.cjs.map