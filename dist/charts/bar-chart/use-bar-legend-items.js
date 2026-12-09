import { useMemo } from "react";
import { getComparisonItemLabel, useChartLegendItems } from "../../components/legend/hooks/use-chart-legend-items.js";
import { COMPARISON_TOTAL_KEY } from "./constants.js";
import { useBarColors } from "./use-bar-colors.js";
// src/charts/bar-chart/use-bar-legend-items.ts
const isComparison = (data, label) => data.some((series) => series.label === label && series.options?.type === "comparison");
/**
* The series a stacked layout's legend lists: every primary, then, with a comparison item, the comparison total it draws.
*
* @param data           - The chart's series.
* @param comparisonItem - The legend's `comparisonItem` option.
* @return The series, and each one's index in `data` for its color.
*/
function getStackedLegendSeries(data, comparisonItem) {
	const indexes = data.flatMap((series, index) => series.options?.type === "comparison" ? [] : [index]);
	const comparison = data.findIndex((series) => series.options?.type === "comparison");
	const series = indexes.map((index) => data[index]);
	if (!comparisonItem || comparison === -1) return {
		series,
		indexes
	};
	return {
		series: [...series, {
			label: COMPARISON_TOTAL_KEY,
			data: [],
			options: { type: "comparison" }
		}],
		indexes: [...indexes, comparison]
	};
}
/**
* Applies what a bar layout changes about a legend: its swatch colors, and the order and kind of its comparison items.
*
* @param data         - The series the items were built from.
* @param items        - The legend items.
* @param layout       - The layout the bars are drawn in.
* @param seriesColors - Each series' bar color, by index.
* @param totalLabel   - The name of a stacked layout's comparison total.
* @return The legend items.
*/
function forBarLayout(data, items, layout, seriesColors, totalLabel) {
	if (layout === "stacked") return items.map((item) => item.seriesLabels?.[0] === "a8c-charts-comparison-total" ? {
		...item,
		label: totalLabel,
		seriesLabels: void 0,
		interactive: false
	} : item);
	if (layout === "overlap") {
		const opaque = items.map((item) => item.shapeStyle ? {
			...item,
			shapeStyle: {
				...item.shapeStyle,
				opacity: void 0
			}
		} : item);
		const seriesItems = opaque.filter((item) => item.seriesLabels);
		const firstLabel = (item) => item.seriesLabels?.[0];
		return [
			...seriesItems.filter((item) => !isComparison(data, firstLabel(item))),
			...seriesItems.filter((item) => isComparison(data, firstLabel(item))),
			...opaque.filter((item) => !item.seriesLabels)
		];
	}
	return items.map((item) => {
		if ((item.seriesLabels?.length ?? 0) < 2) return item;
		const comparisonIndex = data.findIndex((series) => series.options?.type === "comparison" && item.seriesLabels?.includes(series.label));
		return comparisonIndex === -1 ? item : {
			...item,
			color: seriesColors[comparisonIndex]
		};
	});
}
/**
* Builds legend items that match `BarChart`'s bars in a layout, for a custom legend or a chart's own.
*
* @param allData     - The chart's series; those the layout does not draw get no item.
* @param options     - The legend options, and the layout the bars are drawn in.
* @param legendShape - The shape of the legend swatches.
* @return The legend items.
*/
function useBarLegendItems(allData, options = {}, legendShape) {
	const { layout } = options;
	const stacked = useMemo(() => layout === "stacked" ? getStackedLegendSeries(allData, options.comparisonItem) : void 0, [
		allData,
		layout,
		options.comparisonItem
	]);
	const data = stacked?.series ?? allData;
	const getBarColors = useBarColors();
	const seriesColors = useMemo(() => {
		if (!layout) return;
		const colors = getBarColors(allData, { layout });
		return stacked ? stacked.indexes.map((index) => colors[index]) : colors;
	}, [
		allData,
		stacked,
		layout,
		getBarColors
	]);
	const chartLegendOptions = useMemo(() => ({
		...options,
		...stacked && {
			comparisonItem: false,
			comparisonSeriesItems: void 0
		},
		seriesColors
	}), [
		options,
		stacked,
		seriesColors
	]);
	const items = useChartLegendItems(data, chartLegendOptions, legendShape);
	const { comparisonItem } = options;
	return useMemo(() => layout && seriesColors ? forBarLayout(data, items, layout, seriesColors, getComparisonItemLabel(comparisonItem)) : items, [
		data,
		items,
		layout,
		seriesColors,
		comparisonItem
	]);
}
export { useBarLegendItems };

//# sourceMappingURL=use-bar-legend-items.js.map