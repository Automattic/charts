import { forwardRef, useContext, useMemo } from "react";
import { ChartInstanceContext } from "../../charts/private/chart-instance-context/chart-instance-context.js";
import { GlobalChartsContext } from "../../providers/chart-context/global-charts-provider.js";
import { BaseLegend } from "./private/base-legend.js";
import { jsx } from "react/jsx-runtime";
// src/components/legend/legend.tsx
const defaultShapeByChartType = {
	area: "rect",
	line: "line",
	bar: "rect",
	pie: "circle",
	"pie-semi-circle": "circle",
	leaderboard: "circle"
};
const Legend = forwardRef(({ chartId, items, shape, ...props }, ref) => {
	const context = useContext(GlobalChartsContext);
	const chartInstanceContext = useContext(ChartInstanceContext);
	const contextChartId = chartId ?? chartInstanceContext?.chartId;
	const chartData = useMemo(() => contextChartId && context ? context.getChartData(contextChartId) : void 0, [contextChartId, context]);
	const contextItems = chartData?.legendItems;
	const instance = chartInstanceContext?.chartId === contextChartId ? chartInstanceContext : void 0;
	const chartType = instance?.chartType ?? chartData?.chartType;
	const resolvedShape = shape ?? (chartType ? defaultShapeByChartType[chartType] : void 0);
	const legendItems = items || instance?.legendItems || contextItems;
	if (!legendItems) return null;
	return /* @__PURE__ */ jsx(BaseLegend, {
		ref,
		items: legendItems,
		shape: resolvedShape,
		...props,
		chartId: contextChartId
	});
});
export { Legend };

//# sourceMappingURL=legend.js.map