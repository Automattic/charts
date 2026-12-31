import { DataContext } from "@visx/xychart";
import { useContext } from "react";
import date_cutoff_module_default from "./date-cutoff.module.scss.js";
import { getCutoffPosition } from "./get-cutoff-position.js";
import { jsx } from "react/jsx-runtime";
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
	const { xScale, margin, innerHeight } = useContext(DataContext);
	const position = getCutoffPosition(xScale, date);
	if (position === null || !innerHeight || layer === "line" && position.pastEnd) return null;
	const top = margin?.top ?? 0;
	const rangeStart = Number(xScale?.range()[0] ?? 0);
	return layer === "shade" ? /* @__PURE__ */ jsx("rect", {
		className: date_cutoff_module_default["date-cutoff__shade"],
		x: rangeStart,
		y: top,
		width: Math.max(position.x - rangeStart, 0),
		height: innerHeight
	}) : /* @__PURE__ */ jsx("line", {
		className: date_cutoff_module_default["date-cutoff__line"],
		x1: position.x,
		x2: position.x,
		y1: top,
		y2: top + innerHeight
	});
}
export { DateCutoff };

//# sourceMappingURL=date-cutoff.js.map