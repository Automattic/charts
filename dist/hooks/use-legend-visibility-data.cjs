let react = require("react");
// src/hooks/use-legend-visibility-data.ts
/**
* Custom hook to filter and recalculate chart data based on series visibility.
*
* Regardless of whether the legend is interactive (clickable), this hook:
* 1. Filters data to show only visible series (visibility can also be set programmatically)
* 2. Recalculates percentages so visible segments total 100%
* 3. Tracks whether all segments are hidden to show empty state
*
* This is particularly useful for pie charts, donut charts, and semi-circle charts
* where segment visibility and percentages need to be dynamically adjusted.
*
* @example
* ```tsx
* const { visibleData, allSegmentsHidden, legendData } = useLegendVisibilityData({
*   data: chartData,
*   chartId: 'my-pie-chart',
*   isSeriesVisible: (id, label) => context.isSeriesVisible(id, label),
* });
*
* // Use legendData for creating legend items (shows recalculated percentages)
* const legendItems = useChartLegendItems(legendData, legendOptions);
*
* if (allSegmentsHidden) {
*   return <EmptyState />;
* }
*
* // Use visibleData for rendering the chart (only visible segments)
* return <PieChart data={visibleData} />;
* ```
*
* @param params                 - Configuration object for the hook
* @param params.data            - The chart data to filter
* @param params.chartId         - Unique identifier for the chart (required for filtering)
* @param params.isSeriesVisible - Function to check series visibility
* @return Object containing visibleData, allSegmentsHidden flag, and legendData with recalculated percentages
*/
const useLegendVisibilityData = ({ data, chartId, isSeriesVisible }) => {
	const visibleData = (0, react.useMemo)(() => {
		if (!chartId) return data;
		const filtered = data.filter((segment) => isSeriesVisible(chartId, segment.label));
		if (filtered.length === 0) return [];
		const totalValue = filtered.reduce((sum, segment) => sum + segment.value, 0);
		return filtered.map((segment) => ({
			...segment,
			percentage: totalValue > 0 ? segment.value / totalValue * 100 : 0
		}));
	}, [
		data,
		chartId,
		isSeriesVisible
	]);
	return {
		visibleData,
		allSegmentsHidden: (0, react.useMemo)(() => {
			return visibleData.length === 0 && data.length > 0;
		}, [visibleData, data]),
		legendData: (0, react.useMemo)(() => {
			if (!chartId) return data;
			const visibleDataMap = new Map(visibleData.map((d) => [d.label, d]));
			return data.map((segment) => {
				if (!isSeriesVisible(chartId, segment.label)) return segment;
				return visibleDataMap.get(segment.label) || segment;
			});
		}, [
			data,
			visibleData,
			chartId,
			isSeriesVisible
		])
	};
};
exports.useLegendVisibilityData = useLegendVisibilityData;

//# sourceMappingURL=use-legend-visibility-data.cjs.map