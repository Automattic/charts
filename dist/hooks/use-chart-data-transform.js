import { useMemo } from "react";
import { useChartFormatting } from "../providers/chart-context/hooks/use-chart-formatting.js";
import { parseAsLocalDate } from "../utils/date-parsing.js";
// src/hooks/use-chart-data-transform.ts
/**
* Hook that transforms and sorts chart data, handling date parsing and sorting
*
* This hook extracts the common data transformation logic used in both line-chart
* and bar-chart components. It:
* 1. Parses date strings into Date objects, dated in the provider's time zone
* 2. Sorts data points by date when date properties are present
* 3. Returns the original data unchanged when no date properties are found
*
* @param {SeriesData[]} data - The raw chart data to transform
* @return {SeriesData[]} The transformed and sorted data
*/
const useChartDataTransform = (data) => {
	const { timeZone } = useChartFormatting();
	return useMemo(() => {
		const firstPoint = data?.[0]?.data?.[0];
		if (!(firstPoint && ("date" in firstPoint || "dateString" in firstPoint))) return data;
		return data.map((series) => ({
			...series,
			data: series.data.map((point) => {
				let date;
				if ("date" in point && point.date) date = point.date;
				else if ("dateString" in point && point.dateString) date = parseAsLocalDate(point.dateString, timeZone);
				return {
					...point,
					date
				};
			}).sort((a, b) => {
				if (!a.date || !b.date) return 0;
				return a.date.getTime() - b.date.getTime();
			})
		}));
	}, [data, timeZone]);
};
export { useChartDataTransform };

//# sourceMappingURL=use-chart-data-transform.js.map