import clsx from "clsx";
import { forwardRef } from "react";
import "../../styles/chart-scope-class.js";
import { TooltipTheme } from "./private/tooltip-theme.js";
import tooltip_box_module_default from "./tooltip-box.module.scss.js";
import { jsx } from "react/jsx-runtime";
// src/components/tooltip/tooltip-box.tsx
/**
* The chart tooltip box: the dark surface every chart tooltip draws. It does not position itself; place it with `style` or a wrapper.
*
* @param props          - Div attributes, plus `unstyled`.
* @param props.unstyled - Drop the surface, scope class and theme.
* @param ref            - Forwarded to the box element.
* @return The tooltip box.
*/
const TooltipBox = forwardRef(({ unstyled = false, role = "tooltip", className, children, ...rest }, ref) => {
	const box = /* @__PURE__ */ jsx("div", {
		ref,
		role,
		className: clsx("visx-tooltip", !unstyled && ["a8c-charts-tooltip-scope", tooltip_box_module_default.surface], className),
		...rest,
		children
	});
	return unstyled ? box : /* @__PURE__ */ jsx(TooltipTheme, { children: box });
});
TooltipBox.displayName = "TooltipBox";
export { TooltipBox };

//# sourceMappingURL=tooltip-box.js.map