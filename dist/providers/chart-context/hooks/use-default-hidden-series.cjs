let react = require("react");
const require_use_isomorphic_layout_effect = require("../../../hooks/use-isomorphic-layout-effect.cjs");
const require_use_global_charts_context = require("./use-global-charts-context.cjs");
// src/providers/chart-context/hooks/use-default-hidden-series.ts
/**
* Seeds a chart's hidden series once per chart ID, the first time the provider
* sees that ID.
*
* The provider owns the record of what has been seeded, not this hook: a
* mount-scoped one would re-apply the defaults on every remount, and a chart
* remounts for reasons the reader never thinks of as a new chart — switching
* between line and bar, tabbing away and back, a resize flipping tabs into a
* dropdown. Each of those would throw away the series they had just revealed.
*
* @param chartId      - The chart ID passed to the provider's visibility methods.
* @param seriesLabels - Labels to hide when this chart ID is first seen. Later values are ignored.
* @return The resolved hidden-series set.
*/
const useDefaultHiddenSeries = (chartId, seriesLabels) => {
	const { getHiddenSeries, seedChartHiddenSeries, hasSeededChart } = require_use_global_charts_context.useGlobalChartsContext();
	const labelsRef = (0, react.useRef)(seriesLabels);
	labelsRef.current = seriesLabels;
	const hasSeriesLabels = seriesLabels !== void 0;
	const shouldUseDefaults = hasSeriesLabels && !hasSeededChart(chartId);
	require_use_isomorphic_layout_effect.useIsomorphicLayoutEffect(() => {
		if (labelsRef.current === void 0) return;
		seedChartHiddenSeries(chartId, labelsRef.current);
	}, [
		chartId,
		hasSeriesLabels,
		seedChartHiddenSeries
	]);
	return (0, react.useMemo)(() => shouldUseDefaults ? new Set(labelsRef.current) : getHiddenSeries(chartId), [
		shouldUseDefaults,
		getHiddenSeries,
		chartId
	]);
};
exports.useDefaultHiddenSeries = useDefaultHiddenSeries;

//# sourceMappingURL=use-default-hidden-series.cjs.map