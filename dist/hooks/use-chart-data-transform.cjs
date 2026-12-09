let react = require("react");
const require_use_chart_formatting = require("../providers/chart-context/hooks/use-chart-formatting.cjs");
const require_date_parsing = require("../utils/date-parsing.cjs");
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
	const { timeZone } = require_use_chart_formatting.useChartFormatting();
	return (0, react.useMemo)(() => {
		const firstPoint = data?.[0]?.data?.[0];
		if (!(firstPoint && ("date" in firstPoint || "dateString" in firstPoint))) return data;
		return data.map((series) => ({
			...series,
			data: series.data.map((point) => {
				let date;
				if ("date" in point && point.date) date = point.date;
				else if ("dateString" in point && point.dateString) date = require_date_parsing.parseAsLocalDate(point.dateString, timeZone);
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
exports.useChartDataTransform = useChartDataTransform;

//# sourceMappingURL=use-chart-data-transform.cjs.map