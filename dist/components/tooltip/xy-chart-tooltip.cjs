const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _visx_xychart = require("@visx/xychart");
let clsx = require("clsx");
let react = require("react");
const require_chart_instance_context = require("../../charts/private/chart-instance-context/chart-instance-context.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_catalog_pointers = require("../../providers/chart-context/private/catalog-pointers.cjs");
const require_use_chart_scope_element = require("../../providers/chart-scope/use-chart-scope-element.cjs");
const require_use_standalone_scope_class = require("../../providers/chart-scope/use-standalone-scope-class.cjs");
const require_resolve_css_var = require("../../utils/resolve-css-var.cjs");
const require_keyboard_stops = require("./private/keyboard-stops.cjs");
const require_xy_chart_tooltip_overlay = require("./private/xy-chart-tooltip-overlay.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/components/tooltip/xy-chart-tooltip.tsx
const XYChartTooltip = ({ renderTooltip, selectedIndex, tooltipRef, keyboardFocusedClassName, series = [], mode = "group", verticalCrosshairStyle, horizontalCrosshairStyle, ...props }) => {
	const tooltipContext = (0, react.useContext)(_visx_xychart.TooltipContext);
	const scopeElement = require_use_chart_scope_element.useChartScopeElement();
	const crosshairStroke = (0, react.useMemo)(() => {
		const stroke = require_resolve_css_var.resolveCssVariable(require_catalog_pointers.CATALOG_POINTERS.grid, scopeElement);
		return stroke ? { stroke } : void 0;
	}, [scopeElement]);
	const standaloneScopeClass = require_use_standalone_scope_class.useStandaloneScopeClass();
	const tooltipData = (0, react.useMemo)(() => {
		if (mode !== "individual") return [];
		if (series.length === 0) return [];
		const maxDataPoints = Math.max(...series.map((s) => s.data.length));
		const flattened = [];
		for (let dataPointIndex = 0; dataPointIndex < maxDataPoints; dataPointIndex++) for (let seriesIndex = 0; seriesIndex < series.length; seriesIndex++) {
			const seriesData = series[seriesIndex];
			if (dataPointIndex < seriesData.data.length) flattened.push({
				datum: seriesData.data[dataPointIndex],
				seriesLabel: seriesData.label,
				seriesIndex,
				dataPointIndex
			});
		}
		return flattened;
	}, [series, mode]);
	const stops = (0, react.useMemo)(() => require_keyboard_stops.getKeyboardStops(series), [series]);
	const hasKeyboardSelection = (0, react.useRef)(false);
	const closeTooltipNow = (0, react.useCallback)(() => {
		tooltipContext?.updateTooltip({
			tooltipOpen: false,
			tooltipLeft: void 0,
			tooltipTop: void 0,
			tooltipData: void 0
		});
	}, []);
	const chartId = (0, react.useContext)(require_chart_instance_context.ChartInstanceContext)?.chartId;
	const { getHiddenSeries } = require_use_global_charts_context.useGlobalChartsContext();
	const shownSeriesKey = `${chartId ? JSON.stringify([...getHiddenSeries(chartId)].sort()) : void 0}|${(0, react.useMemo)(() => JSON.stringify(series.map(({ label }) => label)), [series])}`;
	const lastShownSeriesKey = (0, react.useRef)(shownSeriesKey);
	(0, react.useEffect)(() => {
		const changed = lastShownSeriesKey.current !== shownSeriesKey;
		lastShownSeriesKey.current = shownSeriesKey;
		if (changed && selectedIndex === void 0) closeTooltipNow();
	}, [
		shownSeriesKey,
		selectedIndex,
		closeTooltipNow
	]);
	(0, react.useEffect)(() => {
		if (selectedIndex === void 0) {
			if (hasKeyboardSelection.current) {
				hasKeyboardSelection.current = false;
				closeTooltipNow();
			}
			return;
		}
		hasKeyboardSelection.current = true;
		if (mode === "group") {
			closeTooltipNow();
			stops.membersAt(selectedIndex).forEach(({ series: member, datum, index }) => {
				tooltipContext?.showTooltip({
					datum,
					key: member.label,
					index
				});
			});
		} else if (mode === "individual") {
			if (selectedIndex < tooltipData.length) {
				const tooltipItem = tooltipData[selectedIndex];
				tooltipContext?.updateTooltip((state) => ({
					...state,
					tooltipData: void 0
				}));
				tooltipContext?.showTooltip({
					datum: tooltipItem.datum,
					key: tooltipItem.seriesLabel,
					index: tooltipItem.dataPointIndex
				});
			}
		}
	}, [
		selectedIndex,
		tooltipData,
		stops
	]);
	const focusableRenderTooltip = (0, react.useMemo)(() => {
		if (!renderTooltip) return void 0;
		return (params) => {
			const tooltipContent = renderTooltip(params);
			if (selectedIndex !== void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				ref: tooltipRef,
				tabIndex: -1,
				role: "tooltip",
				"aria-atomic": "true",
				className: (0, clsx.default)(standaloneScopeClass, keyboardFocusedClassName),
				children: tooltipContent
			}, `chart-tooltip-${selectedIndex}`);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: standaloneScopeClass,
				role: "tooltip",
				"aria-live": "polite",
				children: tooltipContent
			});
		};
	}, [
		renderTooltip,
		selectedIndex,
		tooltipRef,
		keyboardFocusedClassName,
		standaloneScopeClass
	]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_xy_chart_tooltip_overlay.XyChartTooltipOverlay, {
		...props,
		verticalCrosshairStyle: {
			...crosshairStroke,
			...verticalCrosshairStyle
		},
		horizontalCrosshairStyle: {
			...crosshairStroke,
			...horizontalCrosshairStyle
		},
		renderTooltip: focusableRenderTooltip
	});
};
/** @deprecated Use `XYChartTooltip`. */
const AccessibleTooltip = XYChartTooltip;
const useKeyboardNavigation = ({ selectedIndex, setSelectedIndex, isNavigating, setIsNavigating, chartRef, totalPoints, onActivate, preventTooltipScroll = false, visibleSeriesKey }) => {
	const getChartRoot = (0, react.useCallback)(() => chartRef.current?.closest("[role=\"application\"]") ?? chartRef.current, [chartRef]);
	const focusWithoutScrollIfNeeded = (0, react.useCallback)((element) => {
		if (preventTooltipScroll) element?.focus({ preventScroll: true });
		else element?.focus();
	}, [preventTooltipScroll]);
	const tooltipRef = (0, react.useCallback)((element) => {
		if (element && selectedIndex !== void 0) queueMicrotask(() => {
			if (element.isConnected) focusWithoutScrollIfNeeded(element);
		});
	}, [focusWithoutScrollIfNeeded, selectedIndex]);
	const previousTotalPoints = (0, react.useRef)(totalPoints);
	const previousVisibleSeriesKey = (0, react.useRef)(visibleSeriesKey);
	(0, react.useEffect)(() => {
		const countChanged = previousTotalPoints.current !== totalPoints;
		const seriesChanged = previousVisibleSeriesKey.current !== visibleSeriesKey;
		previousTotalPoints.current = totalPoints;
		previousVisibleSeriesKey.current = visibleSeriesKey;
		if (!countChanged && !seriesChanged || selectedIndex === void 0) return;
		const { activeElement } = document;
		const focusIsInChart = activeElement !== null && !!getChartRoot()?.contains(activeElement);
		if (totalPoints === 0 || !focusIsInChart || !countChanged) {
			setSelectedIndex(void 0);
			setIsNavigating(false);
			if (focusIsInChart) focusWithoutScrollIfNeeded(getChartRoot());
			return;
		}
		setSelectedIndex(Math.min(selectedIndex, totalPoints - 1));
	}, [
		selectedIndex,
		totalPoints,
		visibleSeriesKey,
		setSelectedIndex,
		setIsNavigating,
		getChartRoot,
		focusWithoutScrollIfNeeded
	]);
	const onChartFocus = (0, react.useCallback)((event) => {
		if (event.currentTarget.contains(event.relatedTarget)) return;
		if (!isNavigating && selectedIndex !== void 0) setSelectedIndex(0);
	}, [
		isNavigating,
		selectedIndex,
		setSelectedIndex
	]);
	const pointerIndex = (0, react.useRef)(void 0);
	const onChartPointerMove = (0, react.useCallback)((index) => {
		if (selectedIndex === void 0) {
			if (pointerIndex.current !== void 0) pointerIndex.current = index;
			return;
		}
		const root = getChartRoot();
		const activeElement = root?.ownerDocument.activeElement;
		if (activeElement && root.contains(activeElement)) {
			pointerIndex.current = index;
			focusWithoutScrollIfNeeded(root);
		}
		setSelectedIndex(void 0);
		setIsNavigating(false);
	}, [
		selectedIndex,
		setSelectedIndex,
		setIsNavigating,
		getChartRoot,
		focusWithoutScrollIfNeeded
	]);
	return {
		tooltipRef,
		onChartFocus,
		onChartBlur: (0, react.useCallback)((event) => {
			setIsNavigating(false);
			if (!event.currentTarget.contains(event.relatedTarget)) pointerIndex.current = void 0;
		}, [setIsNavigating]),
		onChartKeyDown: (0, react.useCallback)((event) => {
			if (event.key === "Tab" || event.key === "Escape") {
				if (event.key === "Escape" && selectedIndex !== void 0) event.preventDefault();
				focusWithoutScrollIfNeeded(getChartRoot());
				setSelectedIndex(void 0);
				setIsNavigating(false);
				pointerIndex.current = void 0;
				return;
			}
			if (totalPoints === 0) return;
			const currentSelectedIndex = selectedIndex ?? pointerIndex.current ?? -1;
			if (event.key === "ArrowRight" || event.key === "ArrowLeft") pointerIndex.current = void 0;
			if (event.key === "ArrowRight") {
				event.preventDefault();
				setIsNavigating(true);
				setSelectedIndex(Math.min(currentSelectedIndex + 1, totalPoints - 1));
			} else if (event.key === "ArrowLeft") {
				event.preventDefault();
				setIsNavigating(true);
				setSelectedIndex(Math.max(currentSelectedIndex - 1, 0));
			} else if ((event.key === "Enter" || event.key === " ") && selectedIndex !== void 0) {
				event.preventDefault();
				onActivate?.(selectedIndex);
			}
		}, [
			totalPoints,
			selectedIndex,
			setSelectedIndex,
			setIsNavigating,
			getChartRoot,
			focusWithoutScrollIfNeeded,
			onActivate
		]),
		onChartPointerMove
	};
};
exports.AccessibleTooltip = AccessibleTooltip;
exports.XYChartTooltip = XYChartTooltip;
exports.useKeyboardNavigation = useKeyboardNavigation;

//# sourceMappingURL=xy-chart-tooltip.cjs.map