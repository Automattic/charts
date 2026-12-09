import { useLayoutEffect, useState } from "react";
import { PieSelectionAnnouncement } from "./pie-selection-announcement.js";
import { PieTooltip } from "./pie-tooltip.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/charts/private/pie-keyboard-navigation/pie-selection-output.tsx
/**
* Reports the selected segment: a focused tooltip for a keyboard selection, a pointer tooltip on hover, or a screen reader announcement without tooltips.
*
* @param {PieSelectionOutputProps} props - Component props
* @return {JSX.Element} The announcement region and the tooltip, if any
*/
const PieSelectionOutput = ({ withTooltips, selectedIndex, selectedData, keyboardTooltipAnchor, pointerTooltip, chartRef, svgRef, tooltipRef, renderTooltip }) => {
	const [svgOffset, setSvgOffset] = useState({
		top: 0,
		left: 0
	});
	const showKeyboardTooltip = withTooltips && selectedData && keyboardTooltipAnchor;
	useLayoutEffect(() => {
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
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsx(PieSelectionAnnouncement, { data: withTooltips ? void 0 : selectedData }),
		showKeyboardTooltip && /* @__PURE__ */ jsx(PieTooltip, {
			top: svgOffset.top + keyboardTooltipAnchor.top,
			left: svgOffset.left + keyboardTooltipAnchor.left,
			selectedIndex,
			tooltipRef,
			children: renderTooltip({ tooltipData: selectedData })
		}),
		withTooltips && !selectedData && pointerTooltip?.data && /* @__PURE__ */ jsx(PieTooltip, {
			top: pointerTooltip.top,
			left: pointerTooltip.left,
			children: renderTooltip({ tooltipData: pointerTooltip.data })
		})
	] });
};
export { PieSelectionOutput };

//# sourceMappingURL=pie-selection-output.js.map