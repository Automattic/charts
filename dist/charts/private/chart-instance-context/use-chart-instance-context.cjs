let react = require("react");
const require_chart_instance_context = require("./chart-instance-context.cjs");
// src/charts/private/chart-instance-context/use-chart-instance-context.ts
const useChartInstanceContext = () => {
	const context = (0, react.useContext)(require_chart_instance_context.ChartInstanceContext);
	if (!context) throw new Error("useChartInstanceContext must be used within a Chart component");
	return context;
};
exports.useChartInstanceContext = useChartInstanceContext;

//# sourceMappingURL=use-chart-instance-context.cjs.map