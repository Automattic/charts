let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_date_cutoff_module = require("./date-cutoff.module.scss.cjs");
const require_get_cutoff_position = require("./get-cutoff-position.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/date-cutoff/date-cutoff.tsx
/**
* Shades the plot before a date, or draws the line at it. Must be inside `<XYChart>`.
*
* @param root0       - Component props.
* @param root0.date  - The first date with data.
* @param root0.layer - Which part to draw.
* @return The shade or the line, or null when there is nothing to draw.
*/
function DateCutoff({ date, layer }) {
	const { xScale, margin, innerHeight } = (0, react.useContext)(_visx_xychart.DataContext);
	const position = require_get_cutoff_position.getCutoffPosition(xScale, date);
	if (position === null || !innerHeight || layer === "line" && position.pastEnd) return null;
	const top = margin?.top ?? 0;
	const rangeStart = Number(xScale?.range()[0] ?? 0);
	return layer === "shade" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
		className: require_date_cutoff_module["date-cutoff__shade"],
		x: rangeStart,
		y: top,
		width: Math.max(position.x - rangeStart, 0),
		height: innerHeight
	}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("line", {
		className: require_date_cutoff_module["date-cutoff__line"],
		x1: position.x,
		x2: position.x,
		y1: top,
		y2: top + innerHeight
	});
}
exports.DateCutoff = DateCutoff;

//# sourceMappingURL=date-cutoff.cjs.map