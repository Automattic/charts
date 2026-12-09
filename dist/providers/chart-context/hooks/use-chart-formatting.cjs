let react = require("react");
const require_global_charts_provider = require("../global-charts-provider.cjs");
// src/providers/chart-context/hooks/use-chart-formatting.ts
const RUNTIME_FORMATTING = {};
/**
* The locale and time zone dates are rendered in, as set on `GlobalChartsProvider`.
*
* Falls back to the runtime's own rather than throwing: charts render outside a
* provider, and a host that sets neither gets exactly the browser-default
* behavior this package had before the context existed.
*
* @return The host's formatting context.
*/
const useChartFormatting = () => {
	return (0, react.useContext)(require_global_charts_provider.GlobalChartsContext)?.formatting ?? RUNTIME_FORMATTING;
};
exports.useChartFormatting = useChartFormatting;

//# sourceMappingURL=use-chart-formatting.cjs.map