import { LabelValueContent } from "./private/label-value-content.js";
import { TooltipBox } from "./tooltip-box.js";
import { jsx } from "react/jsx-runtime";
// src/components/tooltip/base-tooltip.tsx
/**
* A tooltip box with children or `label: value` content. Prefer `TooltipBox`.
*
* @param props                 - Tooltip props.
* @param props.data            - Data for the default content.
* @param props.top             - Deprecated vertical position.
* @param props.left            - Deprecated horizontal position.
* @param props.component       - Deprecated content component.
* @param props.children        - Tooltip content.
* @param props.className       - Class name passed to the content component.
* @param props.style           - Styles for the box.
* @param props.renderContainer - Deprecated; render the content alone when false.
* @return The tooltip.
*/
const BaseTooltip = ({ data, top, left, component: Component = LabelValueContent, children, className, style, renderContainer = true }) => {
	const content = children || data && /* @__PURE__ */ jsx(Component, {
		data,
		className
	});
	if (!renderContainer) return content;
	return /* @__PURE__ */ jsx(TooltipBox, {
		style: {
			...top === void 0 && left === void 0 ? void 0 : {
				position: "absolute",
				top,
				left,
				transform: "translate(-50%, -100%)"
			},
			...style
		},
		children: content
	});
};
export { BaseTooltip };

//# sourceMappingURL=base-tooltip.js.map