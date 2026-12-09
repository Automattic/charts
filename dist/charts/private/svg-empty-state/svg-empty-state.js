import { Center } from "../center/center.js";
import svg_empty_state_module_default from "./svg-empty-state.module.scss.js";
import { jsx } from "react/jsx-runtime";
// src/charts/private/svg-empty-state/svg-empty-state.tsx
/**
* Renders empty-state text inside an SVG using foreignObject so that the
* message wraps onto multiple lines instead of being clipped.
*
* The component centers the text within the specified area.
*
* @param  root0          - Component props
* @param  root0.x        - X coordinate of the center point
* @param  root0.y        - Y coordinate of the center point
* @param  root0.width    - Available width for the text area
* @param  root0.height   - Available height for the text area
* @param  root0.children - Text content
* @return {JSX.Element} A foreignObject element containing the centered text.
*/
const SvgEmptyState = ({ x, y, width, height, children }) => {
	return /* @__PURE__ */ jsx("foreignObject", {
		x: x - width / 2,
		y: y - height / 2,
		width,
		height,
		children: /* @__PURE__ */ jsx(Center, {
			className: svg_empty_state_module_default["svg-empty-state"],
			children
		})
	});
};
export { SvgEmptyState };

//# sourceMappingURL=svg-empty-state.js.map