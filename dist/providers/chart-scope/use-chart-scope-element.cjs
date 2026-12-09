let react = require("react");
const require_chart_scope_context = require("./chart-scope-context.cjs");
// src/providers/chart-scope/use-chart-scope-element.ts
/**
* Returns the nearest chart scope element, or `null` when rendered outside any scope (and during SSR, before the ref is attached).
*
* @return {HTMLElement | null} The nearest chart scope element, or `null`.
*/
const useChartScopeElement = () => (0, react.useContext)(require_chart_scope_context.ChartScopeContext);
exports.useChartScopeElement = useChartScopeElement;

//# sourceMappingURL=use-chart-scope-element.cjs.map