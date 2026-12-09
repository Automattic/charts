const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _wordpress_ui = require("@wordpress/ui");
let clsx = require("clsx");
let react = require("react");
const require_use_element_size = require("../../../hooks/use-element-size.cjs");
const require_use_isomorphic_layout_effect = require("../../../hooks/use-isomorphic-layout-effect.cjs");
const require_render_legend_slot = require("../chart-composition/render-legend-slot.cjs");
const require_chart_layout_module = require("./chart-layout.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/private/chart-layout/chart-layout.tsx
const ChartLayout = ({ legendPosition, legendElement, legendChildren, children, trailingContent, onContentHeightChange, gap, className, rootRef, style, "data-testid": dataTestId, "data-chart-id": dataChartId }) => {
	const [contentRef, contentWidth, contentHeight] = require_use_element_size.useElementSize();
	const isRenderProp = typeof children === "function";
	const isMeasured = contentHeight > 0;
	const [contentAttached, setContentAttached] = (0, react.useState)(false);
	require_use_isomorphic_layout_effect.useIsomorphicLayoutEffect(() => {
		if (isRenderProp) setContentAttached(true);
	}, [isRenderProp]);
	const visibilityStyle = isRenderProp && !isMeasured ? { visibility: "hidden" } : {};
	(0, react.useEffect)(() => {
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
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
		ref: rootRef,
		direction: "column",
		gap,
		className: (0, clsx.default)(require_chart_layout_module["chart-layout"], className),
		style: {
			...style,
			...visibilityStyle
		},
		"data-chart-id": dataChartId,
		children: [
			legendPosition === "top" && legendElement,
			require_render_legend_slot.renderLegendSlot(legendChildren, "top"),
			isRenderProp ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: contentRef,
				className: require_chart_layout_module["chart-layout__content"],
				children: renderedChildren
			}) : renderedChildren,
			legendPosition === "bottom" && legendElement,
			require_render_legend_slot.renderLegendSlot(legendChildren, "bottom"),
			trailingContent
		]
	});
};
exports.ChartLayout = ChartLayout;

//# sourceMappingURL=chart-layout.cjs.map