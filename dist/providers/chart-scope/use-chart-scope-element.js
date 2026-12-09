import { useContext } from "react";
import { ChartScopeContext } from "./chart-scope-context.js";
// src/providers/chart-scope/use-chart-scope-element.ts
/**
* Returns the nearest chart scope element, or `null` when rendered outside any scope (and during SSR, before the ref is attached).
*
* @return {HTMLElement | null} The nearest chart scope element, or `null`.
*/
const useChartScopeElement = () => useContext(ChartScopeContext);
export { useChartScopeElement };

//# sourceMappingURL=use-chart-scope-element.js.map