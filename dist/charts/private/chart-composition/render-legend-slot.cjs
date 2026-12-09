let react = require("react");
// src/charts/private/chart-composition/render-legend-slot.ts
/**
* Renders legend children filtered by position slot.
*
* @param {LegendChild[]}  legendChildren - The legend children to filter and render
* @param {LegendPosition} position       - The position slot to render
* @return {ReactNode[]} Array of legend elements for the given position
*/
function renderLegendSlot(legendChildren, position) {
	return legendChildren.filter((l) => l.position === position).map((l, i) => (0, react.createElement)(react.Fragment, { key: `legend-${position}-${i}` }, l.element));
}
exports.renderLegendSlot = renderLegendSlot;

//# sourceMappingURL=render-legend-slot.cjs.map