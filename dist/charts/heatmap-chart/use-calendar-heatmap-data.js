import { useMemo } from "react";
import { useChartFormatting } from "../../providers/chart-context/hooks/use-chart-formatting.js";
import { buildCalendarHeatmapData } from "./build-calendar-data.js";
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
	const formatting = useChartFormatting();
	const locale = options.locale ?? formatting.locale;
	const timeZone = options.timeZone ?? formatting.timeZone;
	const { weekStartsOn, hideOutOfRangeDays } = options;
	const gridStart = options.gridSpan?.start;
	const gridEnd = options.gridSpan?.end;
	return useMemo(() => buildCalendarHeatmapData(series, {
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
export { useCalendarHeatmapData };

//# sourceMappingURL=use-calendar-heatmap-data.js.map