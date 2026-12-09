import { useContext } from "react";
import { GlobalChartsContext } from "../global-charts-provider.js";
import { defaultTheme } from "../themes.js";
// src/providers/chart-context/hooks/use-global-charts-theme.ts
/**
* Hook to get the global chart theme from GlobalChartsProvider
*
* @return The global chart theme
*/
const useGlobalChartsTheme = () => {
	return useContext(GlobalChartsContext)?.theme ?? defaultTheme;
};
export { useGlobalChartsTheme };

//# sourceMappingURL=use-global-charts-theme.js.map