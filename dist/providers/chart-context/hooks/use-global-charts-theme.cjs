let react = require("react");
const require_global_charts_provider = require("../global-charts-provider.cjs");
const require_themes = require("../themes.cjs");
// src/providers/chart-context/hooks/use-global-charts-theme.ts
/**
* Hook to get the global chart theme from GlobalChartsProvider
*
* @return The global chart theme
*/
const useGlobalChartsTheme = () => {
	return (0, react.useContext)(require_global_charts_provider.GlobalChartsContext)?.theme ?? require_themes.defaultTheme;
};
exports.useGlobalChartsTheme = useGlobalChartsTheme;

//# sourceMappingURL=use-global-charts-theme.cjs.map