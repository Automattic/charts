let react = require("react");
const require_global_charts_provider = require("../global-charts-provider.cjs");
// src/providers/chart-context/hooks/use-global-charts-context.ts
const useGlobalChartsContext = () => {
	const context = (0, react.useContext)(require_global_charts_provider.GlobalChartsContext);
	if (!context) throw new Error("useGlobalChartsContext must be used within a GlobalChartsProvider");
	return context;
};
exports.useGlobalChartsContext = useGlobalChartsContext;

//# sourceMappingURL=use-global-charts-context.cjs.map