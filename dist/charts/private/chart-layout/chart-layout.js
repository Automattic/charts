import { Stack } from "@wordpress/ui";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { useElementSize } from "../../../hooks/use-element-size.js";
import { useIsomorphicLayoutEffect } from "../../../hooks/use-isomorphic-layout-effect.js";
import { renderLegendSlot } from "../chart-composition/render-legend-slot.js";
import chart_layout_module_default from "./chart-layout.module.scss.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/charts/private/chart-layout/chart-layout.tsx
const ChartLayout = ({ legendPosition, legendElement, legendChildren, children, trailingContent, onContentHeightChange, gap, className, rootRef, style, "data-testid": dataTestId, "data-chart-id": dataChartId }) => {
	const [contentRef, contentWidth, contentHeight] = useElementSize();
	const isRenderProp = typeof children === "function";
	const isMeasured = contentHeight > 0;
	const [contentAttached, setContentAttached] = useState(false);
	useIsomorphicLayoutEffect(() => {
		if (isRenderProp) setContentAttached(true);
	}, [isRenderProp]);
	const visibilityStyle = isRenderProp && !isMeasured ? { visibility: "hidden" } : {};
	useEffect(() => {
		if (isRenderProp && onContentHeightChange && isMeasured) onContentHeightChange(contentHeight);
	}, [
		isRenderProp,
		contentHeight,
		isMeasured,
		onContentHeightChange
	]);
	let renderedChildren;
	if (typeof children === "function") renderedChildren = contentAttached ? children({
		contentWidth,
		contentHeight,
		isMeasured
	}) : null;
	else renderedChildren = children;
	return /* @__PURE__ */ jsxs(Stack, {
		ref: rootRef,
		direction: "column",
		gap,
		className: clsx(chart_layout_module_default["chart-layout"], className),
		style: {
			...style,
			...visibilityStyle
		},
		"data-chart-id": dataChartId,
		children: [
			legendPosition === "top" && legendElement,
			renderLegendSlot(legendChildren, "top"),
			isRenderProp ? /* @__PURE__ */ jsx("div", {
				ref: contentRef,
				className: chart_layout_module_default["chart-layout__content"],
				children: renderedChildren
			}) : renderedChildren,
			legendPosition === "bottom" && legendElement,
			renderLegendSlot(legendChildren, "bottom"),
			trailingContent
		]
	});
};
export { ChartLayout };

//# sourceMappingURL=chart-layout.js.map