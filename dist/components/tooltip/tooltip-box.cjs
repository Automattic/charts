const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let clsx = require("clsx");
let react = require("react");
require("../../styles/chart-scope-class.cjs");
const require_tooltip_theme = require("./private/tooltip-theme.cjs");
const require_tooltip_box_module = require("./tooltip-box.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/components/tooltip/tooltip-box.tsx
/**
* The chart tooltip box: the dark surface every chart tooltip draws. It does not position itself; place it with `style` or a wrapper.
*
* @param props          - Div attributes, plus `unstyled`.
* @param props.unstyled - Drop the surface, scope class and theme.
* @param ref            - Forwarded to the box element.
* @return The tooltip box.
*/
const TooltipBox = (0, react.forwardRef)(({ unstyled = false, role = "tooltip", className, children, ...rest }, ref) => {
	const box = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		ref,
		role,
		className: (0, clsx.default)("visx-tooltip", !unstyled && ["a8c-charts-tooltip-scope", require_tooltip_box_module.surface], className),
		...rest,
		children
	});
	return unstyled ? box : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_tooltip_theme.TooltipTheme, { children: box });
});
TooltipBox.displayName = "TooltipBox";
exports.TooltipBox = TooltipBox;

//# sourceMappingURL=tooltip-box.cjs.map