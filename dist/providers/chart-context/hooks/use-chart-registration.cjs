let react = require("react");
const require_use_deep_memo = require("../../../hooks/use-deep-memo.cjs");
const require_use_global_charts_context = require("./use-global-charts-context.cjs");
// src/providers/chart-context/hooks/use-chart-registration.ts
const useChartRegistration = ({ chartId, legendItems, chartType, isDataValid, metadata }) => {
	const { registerChart, unregisterChart } = require_use_global_charts_context.useGlobalChartsContext();
	const stableLegendItems = require_use_deep_memo.useDeepMemo(legendItems);
	const memoizedMetadata = (0, react.useMemo)(() => metadata, [metadata]);
	(0, react.useEffect)(() => {
		if (isDataValid) registerChart(chartId, {
			legendItems: stableLegendItems,
			chartType,
			metadata: memoizedMetadata
		});
		return () => {
			unregisterChart(chartId);
		};
	}, [
		chartId,
		stableLegendItems,
		chartType,
		memoizedMetadata,
		isDataValid
	]);
};
exports.useChartRegistration = useChartRegistration;

//# sourceMappingURL=use-chart-registration.cjs.map