let react = require("react");
// src/providers/chart-context/hooks/use-chart-id.ts
const useChartId = (providedId) => {
	const generatedId = (0, react.useId)();
	return providedId || generatedId;
};
exports.useChartId = useChartId;

//# sourceMappingURL=use-chart-id.cjs.map