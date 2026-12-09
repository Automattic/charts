let _visx_group = require("@visx/group");
let react = require("react");
const require_legend = require("../../../components/legend/legend.cjs");
// src/charts/private/chart-composition/use-chart-children.ts
/**
* Custom hook to process and categorize chart children for composition API.
* Extracts children from compound components (Chart.SVG, Chart.HTML) and
* maintains backward compatibility with legacy Group components.
*
* @param {ReactNode} children  - The children prop from the chart component
* @param {string}    chartType - The type of chart (e.g., 'PieChart', 'BarChart')
* @return {ChartChildren} Categorized children for rendering
*/
function useChartChildren(children, chartType) {
	return (0, react.useMemo)(() => {
		const svg = [];
		const html = [];
		const legend = [];
		const other = [];
		const nonLegend = [];
		react.Children.forEach(children, (child) => {
			if ((0, react.isValidElement)(child)) {
				if (child.type === require_legend.Legend) {
					const rawPosition = child.props?.position;
					const position = rawPosition === "top" || rawPosition === "bottom" ? rawPosition : "bottom";
					legend.push({
						element: child,
						position
					});
					return;
				}
				const displayName = child.type?.displayName;
				if (displayName === `${chartType}.SVG` || displayName === "Chart.SVG") {
					const { children: svgChildren } = child.props ?? {};
					if (svgChildren) react.Children.forEach(svgChildren, (svgChild) => {
						svg.push(svgChild);
					});
				} else if (displayName === `${chartType}.HTML` || displayName === "Chart.HTML") {
					const { children: htmlChildren } = child.props ?? {};
					if (htmlChildren) react.Children.forEach(htmlChildren, (htmlChild) => {
						html.push(htmlChild);
					});
				} else if (child.type === _visx_group.Group) svg.push(child);
				else other.push(child);
			}
			nonLegend.push(child);
		});
		return {
			svgChildren: svg,
			htmlChildren: html,
			legendChildren: legend,
			otherChildren: other,
			nonLegendChildren: nonLegend
		};
	}, [children, chartType]);
}
exports.useChartChildren = useChartChildren;

//# sourceMappingURL=use-chart-children.cjs.map