let _wordpress_i18n = require("@wordpress/i18n");
let react = require("react");
const require_use_global_charts_context = require("../../../providers/chart-context/hooks/use-global-charts-context.cjs");
// src/charts/leaderboard-chart/hooks/use-leaderboard-legend-items.ts
/**
* Hook to create legend items from leaderboard data
* @param root0                         - Configuration object
* @param root0.data                    - Array of leaderboard entries
* @param root0.primaryColor            - Primary color override
* @param root0.secondaryColor          - Secondary color override
* @param root0.withComparison          - Whether comparison data is shown
* @param root0.withOverlayLabel        - Whether to overlay the label on top of the bar
* @param root0.legendLabels            - Custom labels for legend items
* @param root0.legendLabels.primary    - Label for primary period data
* @param root0.legendLabels.comparison - Label for comparison period data
* @return Array of legend items for the leaderboard chart
*/
function useLeaderboardLegendItems({ data, primaryColor, secondaryColor, withComparison = false, withOverlayLabel = false, legendLabels }) {
	const { getElementStyles } = require_use_global_charts_context.useGlobalChartsContext();
	return (0, react.useMemo)(() => {
		if (!data || data.length === 0) return [];
		const items = [];
		const { color: resolvedPrimaryColor } = getElementStyles({
			index: 0,
			overrideColor: primaryColor
		});
		items.push({
			label: legendLabels?.primary || (0, _wordpress_i18n.__)("Current period", "jetpack-charts"),
			color: resolvedPrimaryColor
		});
		if (withComparison && !withOverlayLabel) {
			const { color: resolvedSecondaryColor } = getElementStyles({
				index: 1,
				overrideColor: secondaryColor
			});
			items.push({
				label: legendLabels?.comparison || (0, _wordpress_i18n.__)("Previous period", "jetpack-charts"),
				color: resolvedSecondaryColor
			});
		}
		return items;
	}, [
		data,
		primaryColor,
		secondaryColor,
		withComparison,
		legendLabels,
		getElementStyles,
		withOverlayLabel
	]);
}
exports.useLeaderboardLegendItems = useLeaderboardLegendItems;

//# sourceMappingURL=use-leaderboard-legend-items.cjs.map