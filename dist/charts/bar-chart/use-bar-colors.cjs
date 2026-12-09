let react = require("react");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_catalog_pointers = require("../../providers/chart-context/private/catalog-pointers.cjs");
const require_color_utils = require("../../utils/color-utils.cjs");
const require_grouped_bars = require("./private/grouped-bars.cjs");
const require_overlap_bars = require("./private/overlap-bars.cjs");
// src/charts/bar-chart/use-bar-colors.ts
/**
* Reads the colors `BarChart` fills series with, so a custom tooltip or legend can match the bars.
*
* @return A function from series and a layout to each series' bar color, by index.
*/
function useBarColors() {
	const { getElementStyles, backgroundColor = require_catalog_pointers.BACKGROUND_FALLBACK, comparisonColor = require_catalog_pointers.COMPARISON_FALLBACK, theme } = require_use_global_charts_context.useGlobalChartsContext();
	const comparisonOpacity = theme.barChart?.barStyles?.comparison?.opacity;
	return (0, react.useCallback)((series, { layout = "grouped" } = {}) => {
		const colors = series.map((data, index) => getElementStyles({
			data,
			index
		}).color);
		if (layout === "stacked") {
			const primaries = series.filter((data) => !require_overlap_bars.isComparisonSeries(data));
			const stroked = series.findIndex((data) => require_overlap_bars.isComparisonSeries(data) && data.options?.stroke);
			const roleColor = require_color_utils.isValidHexColor(backgroundColor) ? require_overlap_bars.tintWithContrast(comparisonColor, backgroundColor) : comparisonColor;
			const totalColor = stroked === -1 ? roleColor : colors[stroked];
			return series.map((data) => require_overlap_bars.isComparisonSeries(data) ? totalColor : getElementStyles({
				data,
				index: primaries.indexOf(data)
			}).color);
		}
		if (layout !== "overlap") return comparisonOpacity === void 0 ? require_grouped_bars.getGroupedBarColors(series, colors, backgroundColor) : colors;
		return require_overlap_bars.getOverlapBarColors(series, colors, [getElementStyles({ index: 0 }).color, getElementStyles({ index: 1 }).color], backgroundColor);
	}, [
		getElementStyles,
		backgroundColor,
		comparisonColor,
		comparisonOpacity
	]);
}
exports.useBarColors = useBarColors;

//# sourceMappingURL=use-bar-colors.cjs.map