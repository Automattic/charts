let react = require("react");
const require_pie_selection_announcement = require("./pie-selection-announcement.cjs");
const require_pie_tooltip = require("./pie-tooltip.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/pie-keyboard-navigation/pie-selection-output.tsx
/**
* Reports the selected segment: a focused tooltip for a keyboard selection, a pointer tooltip on hover, or a screen reader announcement without tooltips.
*
* @param {PieSelectionOutputProps} props - Component props
* @return {JSX.Element} The announcement region and the tooltip, if any
*/
const PieSelectionOutput = ({ withTooltips, selectedIndex, selectedData, keyboardTooltipAnchor, pointerTooltip, chartRef, svgRef, tooltipRef, renderTooltip }) => {
	const [svgOffset, setSvgOffset] = (0, react.useState)({
		top: 0,
		left: 0
	});
	const showKeyboardTooltip = withTooltips && selectedData && keyboardTooltipAnchor;
	(0, react.useLayoutEffect)(() => {
		const chartBounds = chartRef.current?.getBoundingClientRect();
		const svgBounds = svgRef.current?.getBoundingClientRect();
		if (!showKeyboardTooltip || !chartBounds || !svgBounds) return;
		const top = svgBounds.top - chartBounds.top;
		const left = svgBounds.left - chartBounds.left;
		setSvgOffset((current) => current.top === top && current.left === left ? current : {
			top,
			left
		});
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_pie_selection_announcement.PieSelectionAnnouncement, { data: withTooltips ? void 0 : selectedData }),
		showKeyboardTooltip && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_pie_tooltip.PieTooltip, {
			top: svgOffset.top + keyboardTooltipAnchor.top,
			left: svgOffset.left + keyboardTooltipAnchor.left,
			selectedIndex,
			tooltipRef,
			children: renderTooltip({ tooltipData: selectedData })
		}),
		withTooltips && !selectedData && pointerTooltip?.data && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_pie_tooltip.PieTooltip, {
			top: pointerTooltip.top,
			left: pointerTooltip.left,
			children: renderTooltip({ tooltipData: pointerTooltip.data })
		})
	] });
};
exports.PieSelectionOutput = PieSelectionOutput;

//# sourceMappingURL=pie-selection-output.cjs.map