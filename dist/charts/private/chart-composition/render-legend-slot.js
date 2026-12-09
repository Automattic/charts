import { Fragment, createElement } from "react";
// src/charts/private/chart-composition/render-legend-slot.ts
/**
* Renders legend children filtered by position slot.
*
* @param {LegendChild[]}  legendChildren - The legend children to filter and render
* @param {LegendPosition} position       - The position slot to render
* @return {ReactNode[]} Array of legend elements for the given position
*/
function renderLegendSlot(legendChildren, position) {
	return legendChildren.filter((l) => l.position === position).map((l, i) => createElement(Fragment, { key: `legend-${position}-${i}` }, l.element));
}
export { renderLegendSlot };

//# sourceMappingURL=render-legend-slot.js.map