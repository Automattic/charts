import { BoundedTooltip } from "../../../components/tooltip/private/bounded-tooltip.js";
import { useStandaloneScopeClass } from "../../../providers/chart-scope/use-standalone-scope-class.js";
import { jsx } from "react/jsx-runtime";
// src/charts/private/pie-keyboard-navigation/pie-tooltip.tsx
const TOOLTIP_BOX_STYLE = { zIndex: 3 };
const PieTooltip = ({ top, left, selectedIndex, tooltipRef, children }) => {
	const standaloneScopeClass = useStandaloneScopeClass();
	return /* @__PURE__ */ jsx(BoundedTooltip, {
		top,
		left,
		style: TOOLTIP_BOX_STYLE,
		children: selectedIndex === void 0 ? /* @__PURE__ */ jsx("div", {
			className: standaloneScopeClass,
			role: "tooltip",
			children
		}) : /* @__PURE__ */ jsx("div", {
			ref: tooltipRef,
			tabIndex: -1,
			role: "tooltip",
			"aria-atomic": "true",
			className: standaloneScopeClass,
			children
		}, `chart-tooltip-${selectedIndex}`)
	});
};
export { PieTooltip };

//# sourceMappingURL=pie-tooltip.js.map