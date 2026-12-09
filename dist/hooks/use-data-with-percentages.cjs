let react = require("react");
// src/hooks/use-data-with-percentages.ts
/**
* Hook to calculate percentages from values for chart data.
* Ensures percentages are always derived from values (single source of truth).
*
* @param data - Array of data points with values
* @return Data with calculated percentages
*/
const useDataWithPercentages = (data) => {
	return (0, react.useMemo)(() => {
		const totalValue = data.reduce((sum, segment) => sum + segment.value, 0);
		return data.map((segment) => ({
			...segment,
			percentage: totalValue > 0 ? segment.value / totalValue * 100 : 0
		}));
	}, [data]);
};
exports.useDataWithPercentages = useDataWithPercentages;

//# sourceMappingURL=use-data-with-percentages.cjs.map