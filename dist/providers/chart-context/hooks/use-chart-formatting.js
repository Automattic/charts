import { useContext } from "react";
import { GlobalChartsContext } from "../global-charts-provider.js";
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
	return useContext(GlobalChartsContext)?.formatting ?? RUNTIME_FORMATTING;
};
export { useChartFormatting };

//# sourceMappingURL=use-chart-formatting.js.map