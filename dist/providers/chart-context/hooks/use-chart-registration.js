import { useEffect, useMemo } from "react";
import { useDeepMemo } from "../../../hooks/use-deep-memo.js";
import { useGlobalChartsContext } from "./use-global-charts-context.js";
// src/providers/chart-context/hooks/use-chart-registration.ts
const useChartRegistration = ({ chartId, legendItems, chartType, isDataValid, metadata }) => {
	const { registerChart, unregisterChart } = useGlobalChartsContext();
	const stableLegendItems = useDeepMemo(legendItems);
	const memoizedMetadata = useMemo(() => metadata, [metadata]);
	useEffect(() => {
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
export { useChartRegistration };

//# sourceMappingURL=use-chart-registration.js.map