import { useTooltip } from "@visx/tooltip";
import { __, sprintf } from "@wordpress/i18n";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { useKeyboardNavigation } from "../../../components/tooltip/xy-chart-tooltip.js";
import { formatDataPointValue } from "../../../utils/format-data-point-value.js";
// src/charts/private/pie-keyboard-navigation/use-pie-keyboard-navigation.ts
const usePieKeyboardNavigation = ({ navigationArcs, withTooltips, tooltipOffsetX, tooltipOffsetY, legendValueDisplay }) => {
	const chartRef = useRef(null);
	const svgRef = useRef(null);
	const [selectedIndex, setSelectedIndex] = useState(void 0);
	const [isNavigating, setIsNavigating] = useState(false);
	const { tooltipOpen, tooltipLeft, tooltipTop, tooltipData, hideTooltip, showTooltip } = useTooltip();
	const { tooltipRef: focusTooltip, onChartFocus, onChartBlur, onChartKeyDown, onChartPointerMove } = useKeyboardNavigation({
		selectedIndex,
		setSelectedIndex,
		isNavigating,
		setIsNavigating,
		chartRef,
		totalPoints: navigationArcs.length,
		visibleSeriesKey: JSON.stringify(navigationArcs.map((arcDatum) => arcDatum.data.label))
	});
	const selectedArc = selectedIndex === void 0 ? void 0 : navigationArcs[selectedIndex];
	const keyboardTooltip = useRef(null);
	const tooltipLostFocus = useRef(false);
	const tooltipRef = useCallback((element) => {
		if (element) {
			keyboardTooltip.current = element;
			focusTooltip(element);
		} else if (keyboardTooltip.current?.ownerDocument.activeElement === keyboardTooltip.current) tooltipLostFocus.current = true;
	}, [focusTooltip]);
	useLayoutEffect(() => {
		if (!tooltipLostFocus.current) return;
		tooltipLostFocus.current = false;
		if (keyboardTooltip.current?.isConnected) return;
		const { activeElement, body } = chartRef.current?.ownerDocument ?? document;
		if (activeElement === null || activeElement === body) chartRef.current?.focus();
	});
	const getSegmentName = (data) => {
		const value = formatDataPointValue(data, legendValueDisplay);
		return value ? sprintf(__("%1$s: %2$s", "jetpack-charts"), data.label, value) : data.label;
	};
	const getSegmentProps = (data, navigationIndex) => ({
		role: "img",
		"aria-label": getSegmentName(data),
		onMouseMove: (event) => {
			onChartPointerMove(navigationIndex);
			if (!withTooltips) return;
			const bounds = chartRef.current?.getBoundingClientRect();
			if (!bounds) return;
			showTooltip({
				tooltipData: data,
				tooltipLeft: event.clientX - bounds.left + tooltipOffsetX,
				tooltipTop: event.clientY - bounds.top + tooltipOffsetY
			});
		},
		onMouseLeave: withTooltips ? hideTooltip : void 0
	});
	return {
		chartRef,
		svgRef,
		selectedArc,
		getSegmentProps,
		getKeyboardTooltipAnchor: useCallback((originX, originY, [x, y]) => withTooltips ? {
			left: originX + x + tooltipOffsetX,
			top: originY + y + tooltipOffsetY
		} : void 0, [
			withTooltips,
			tooltipOffsetX,
			tooltipOffsetY
		]),
		selectionOutputProps: {
			withTooltips,
			selectedIndex,
			selectedData: selectedArc?.data,
			chartRef,
			svgRef,
			tooltipRef,
			pointerTooltip: tooltipOpen ? {
				data: tooltipData,
				left: tooltipLeft || 0,
				top: tooltipTop || 0
			} : void 0
		},
		chartProps: {
			role: "application",
			tabIndex: 0,
			onKeyDown: onChartKeyDown,
			onFocus: onChartFocus,
			onBlur: onChartBlur
		}
	};
};
export { usePieKeyboardNavigation };

//# sourceMappingURL=use-pie-keyboard-navigation.js.map