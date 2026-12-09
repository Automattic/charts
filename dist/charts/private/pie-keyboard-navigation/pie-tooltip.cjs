const require_bounded_tooltip = require("../../../components/tooltip/private/bounded-tooltip.cjs");
const require_use_standalone_scope_class = require("../../../providers/chart-scope/use-standalone-scope-class.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/pie-keyboard-navigation/pie-tooltip.tsx
const TOOLTIP_BOX_STYLE = { zIndex: 3 };
const PieTooltip = ({ top, left, selectedIndex, tooltipRef, children }) => {
	const standaloneScopeClass = require_use_standalone_scope_class.useStandaloneScopeClass();
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_bounded_tooltip.BoundedTooltip, {
		top,
		left,
		style: TOOLTIP_BOX_STYLE,
		children: selectedIndex === void 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			className: standaloneScopeClass,
			role: "tooltip",
			children
		}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			ref: tooltipRef,
			tabIndex: -1,
			role: "tooltip",
			"aria-atomic": "true",
			className: standaloneScopeClass,
			children
		}, `chart-tooltip-${selectedIndex}`)
	});
};
exports.PieTooltip = PieTooltip;

//# sourceMappingURL=pie-tooltip.cjs.map