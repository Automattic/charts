import { Group } from "@visx/group";
import { Children, isValidElement, useMemo } from "react";
import { Legend } from "../../../components/legend/legend.js";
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
	return useMemo(() => {
		const svg = [];
		const html = [];
		const legend = [];
		const other = [];
		const nonLegend = [];
		Children.forEach(children, (child) => {
			if (isValidElement(child)) {
				if (child.type === Legend) {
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
					if (svgChildren) Children.forEach(svgChildren, (svgChild) => {
						svg.push(svgChild);
					});
				} else if (displayName === `${chartType}.HTML` || displayName === "Chart.HTML") {
					const { children: htmlChildren } = child.props ?? {};
					if (htmlChildren) Children.forEach(htmlChildren, (htmlChild) => {
						html.push(htmlChild);
					});
				} else if (child.type === Group) svg.push(child);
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
export { useChartChildren };

//# sourceMappingURL=use-chart-children.js.map