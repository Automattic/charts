let _visx_text = require("@visx/text");
// src/utils/get-edge-tick-widths.ts
/**
* Rendered widths of the first and last tick labels on an axis.
*
* An unmeasurable label reserves nothing, which is what a width of 0 already
* means to every caller, so it is reported as 0 rather than as its own case.
*
* @param          ticks      - Tick values, in axis order.
* @param          formatTick - Function to format a tick.
* @param {object} labelStyle - Style object for the label.
* @return {object} - Widths in pixels.
*/
const getEdgeTickWidths = (ticks, formatTick, labelStyle) => {
	if (!ticks.length) return {
		first: 0,
		last: 0
	};
	const lastIndex = ticks.length - 1;
	const label = (tick, index) => String(formatTick ? formatTick(tick, index, []) ?? "" : tick);
	return {
		first: (0, _visx_text.getStringWidth)(label(ticks[0], 0), labelStyle) ?? 0,
		last: (0, _visx_text.getStringWidth)(label(ticks[lastIndex], lastIndex), labelStyle) ?? 0
	};
};
exports.getEdgeTickWidths = getEdgeTickWidths;

//# sourceMappingURL=get-edge-tick-widths.cjs.map