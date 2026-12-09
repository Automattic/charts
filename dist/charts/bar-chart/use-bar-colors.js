import { useCallback } from "react";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { BACKGROUND_FALLBACK, COMPARISON_FALLBACK } from "../../providers/chart-context/private/catalog-pointers.js";
import { isValidHexColor } from "../../utils/color-utils.js";
import { getGroupedBarColors } from "./private/grouped-bars.js";
import { getOverlapBarColors, isComparisonSeries, tintWithContrast } from "./private/overlap-bars.js";
// src/charts/bar-chart/use-bar-colors.ts
/**
* Reads the colors `BarChart` fills series with, so a custom tooltip or legend can match the bars.
*
* @return A function from series and a layout to each series' bar color, by index.
*/
function useBarColors() {
	const { getElementStyles, backgroundColor = BACKGROUND_FALLBACK, comparisonColor = COMPARISON_FALLBACK, theme } = useGlobalChartsContext();
	const comparisonOpacity = theme.barChart?.barStyles?.comparison?.opacity;
	return useCallback((series, { layout = "grouped" } = {}) => {
		const colors = series.map((data, index) => getElementStyles({
			data,
			index
		}).color);
		if (layout === "stacked") {
			const primaries = series.filter((data) => !isComparisonSeries(data));
			const stroked = series.findIndex((data) => isComparisonSeries(data) && data.options?.stroke);
			const roleColor = isValidHexColor(backgroundColor) ? tintWithContrast(comparisonColor, backgroundColor) : comparisonColor;
			const totalColor = stroked === -1 ? roleColor : colors[stroked];
			return series.map((data) => isComparisonSeries(data) ? totalColor : getElementStyles({
				data,
				index: primaries.indexOf(data)
			}).color);
		}
		if (layout !== "overlap") return comparisonOpacity === void 0 ? getGroupedBarColors(series, colors, backgroundColor) : colors;
		return getOverlapBarColors(series, colors, [getElementStyles({ index: 0 }).color, getElementStyles({ index: 1 }).color], backgroundColor);
	}, [
		getElementStyles,
		backgroundColor,
		comparisonColor,
		comparisonOpacity
	]);
}
export { useBarColors };

//# sourceMappingURL=use-bar-colors.js.map