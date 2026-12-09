import { useMemo } from "react";
import { useChartFormatting } from "../../providers/chart-context/hooks/use-chart-formatting.js";
import { buildMonthCalendarHeatmapData } from "./build-month-calendar-data.js";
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
	const formatting = useChartFormatting();
	const locale = options.locale ?? formatting.locale;
	const { weekStartsOn } = options;
	const { start, end } = range;
	return useMemo(() => buildMonthCalendarHeatmapData(valueByDay, {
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
export { useMonthCalendarHeatmapData };

//# sourceMappingURL=use-month-calendar-heatmap-data.js.map