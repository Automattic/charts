let react = require("react");
const require_chart_instance_context = require("../../charts/private/chart-instance-context/chart-instance-context.cjs");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_base_legend = require("./private/base-legend.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/components/legend/legend.tsx
const defaultShapeByChartType = {
	area: "rect",
	line: "line",
	bar: "rect",
	pie: "circle",
	"pie-semi-circle": "circle",
	leaderboard: "circle"
};
const Legend = (0, react.forwardRef)(({ chartId, items, shape, ...props }, ref) => {
	const context = (0, react.useContext)(require_global_charts_provider.GlobalChartsContext);
	const chartInstanceContext = (0, react.useContext)(require_chart_instance_context.ChartInstanceContext);
	const contextChartId = chartId ?? chartInstanceContext?.chartId;
	const chartData = (0, react.useMemo)(() => contextChartId && context ? context.getChartData(contextChartId) : void 0, [contextChartId, context]);
	const contextItems = chartData?.legendItems;
	const instance = chartInstanceContext?.chartId === contextChartId ? chartInstanceContext : void 0;
	const chartType = instance?.chartType ?? chartData?.chartType;
	const resolvedShape = shape ?? (chartType ? defaultShapeByChartType[chartType] : void 0);
	const legendItems = items || instance?.legendItems || contextItems;
	if (!legendItems) return null;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_base_legend.BaseLegend, {
		ref,
		items: legendItems,
		shape: resolvedShape,
		...props,
		chartId: contextChartId
	});
});
exports.Legend = Legend;

//# sourceMappingURL=legend.cjs.map