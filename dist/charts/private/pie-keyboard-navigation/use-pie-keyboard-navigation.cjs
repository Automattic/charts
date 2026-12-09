let _visx_tooltip = require("@visx/tooltip");
let _wordpress_i18n = require("@wordpress/i18n");
let react = require("react");
const require_xy_chart_tooltip = require("../../../components/tooltip/xy-chart-tooltip.cjs");
const require_format_data_point_value = require("../../../utils/format-data-point-value.cjs");
// src/charts/private/pie-keyboard-navigation/use-pie-keyboard-navigation.ts
const usePieKeyboardNavigation = ({ navigationArcs, withTooltips, tooltipOffsetX, tooltipOffsetY, legendValueDisplay }) => {
	const chartRef = (0, react.useRef)(null);
	const svgRef = (0, react.useRef)(null);
	const [selectedIndex, setSelectedIndex] = (0, react.useState)(void 0);
	const [isNavigating, setIsNavigating] = (0, react.useState)(false);
	const { tooltipOpen, tooltipLeft, tooltipTop, tooltipData, hideTooltip, showTooltip } = (0, _visx_tooltip.useTooltip)();
	const { tooltipRef: focusTooltip, onChartFocus, onChartBlur, onChartKeyDown, onChartPointerMove } = require_xy_chart_tooltip.useKeyboardNavigation({
		selectedIndex,
		setSelectedIndex,
		isNavigating,
		setIsNavigating,
		chartRef,
		totalPoints: navigationArcs.length,
		visibleSeriesKey: JSON.stringify(navigationArcs.map((arcDatum) => arcDatum.data.label))
	});
	const selectedArc = selectedIndex === void 0 ? void 0 : navigationArcs[selectedIndex];
	const keyboardTooltip = (0, react.useRef)(null);
	const tooltipLostFocus = (0, react.useRef)(false);
	const tooltipRef = (0, react.useCallback)((element) => {
		if (element) {
			keyboardTooltip.current = element;
			focusTooltip(element);
		} else if (keyboardTooltip.current?.ownerDocument.activeElement === keyboardTooltip.current) tooltipLostFocus.current = true;
	}, [focusTooltip]);
	(0, react.useLayoutEffect)(() => {
		if (!tooltipLostFocus.current) return;
		tooltipLostFocus.current = false;
		if (keyboardTooltip.current?.isConnected) return;
		const { activeElement, body } = chartRef.current?.ownerDocument ?? document;
		if (activeElement === null || activeElement === body) chartRef.current?.focus();
	});
	const getSegmentName = (data) => {
		const value = require_format_data_point_value.formatDataPointValue(data, legendValueDisplay);
		return value ? (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n.__)("%1$s: %2$s", "jetpack-charts"), data.label, value) : data.label;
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
		getKeyboardTooltipAnchor: (0, react.useCallback)((originX, originY, [x, y]) => withTooltips ? {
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
exports.usePieKeyboardNavigation = usePieKeyboardNavigation;

//# sourceMappingURL=use-pie-keyboard-navigation.cjs.map