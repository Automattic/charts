import { TooltipContext } from "@visx/xychart";
import clsx from "clsx";
import { useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { ChartInstanceContext } from "../../charts/private/chart-instance-context/chart-instance-context.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { CATALOG_POINTERS } from "../../providers/chart-context/private/catalog-pointers.js";
import { useChartScopeElement } from "../../providers/chart-scope/use-chart-scope-element.js";
import { useStandaloneScopeClass } from "../../providers/chart-scope/use-standalone-scope-class.js";
import { resolveCssVariable } from "../../utils/resolve-css-var.js";
import { getKeyboardStops } from "./private/keyboard-stops.js";
import { XyChartTooltipOverlay } from "./private/xy-chart-tooltip-overlay.js";
import { jsx } from "react/jsx-runtime";
// src/components/tooltip/xy-chart-tooltip.tsx
const XYChartTooltip = ({ renderTooltip, selectedIndex, tooltipRef, keyboardFocusedClassName, series = [], mode = "group", verticalCrosshairStyle, horizontalCrosshairStyle, ...props }) => {
	const tooltipContext = useContext(TooltipContext);
	const scopeElement = useChartScopeElement();
	const crosshairStroke = useMemo(() => {
		const stroke = resolveCssVariable(CATALOG_POINTERS.grid, scopeElement);
		return stroke ? { stroke } : void 0;
	}, [scopeElement]);
	const standaloneScopeClass = useStandaloneScopeClass();
	const tooltipData = useMemo(() => {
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
	const stops = useMemo(() => getKeyboardStops(series), [series]);
	const hasKeyboardSelection = useRef(false);
	const closeTooltipNow = useCallback(() => {
		tooltipContext?.updateTooltip({
			tooltipOpen: false,
			tooltipLeft: void 0,
			tooltipTop: void 0,
			tooltipData: void 0
		});
	}, []);
	const chartId = useContext(ChartInstanceContext)?.chartId;
	const { getHiddenSeries } = useGlobalChartsContext();
	const shownSeriesKey = `${chartId ? JSON.stringify([...getHiddenSeries(chartId)].sort()) : void 0}|${useMemo(() => JSON.stringify(series.map(({ label }) => label)), [series])}`;
	const lastShownSeriesKey = useRef(shownSeriesKey);
	useEffect(() => {
		const changed = lastShownSeriesKey.current !== shownSeriesKey;
		lastShownSeriesKey.current = shownSeriesKey;
		if (changed && selectedIndex === void 0) closeTooltipNow();
	}, [
		shownSeriesKey,
		selectedIndex,
		closeTooltipNow
	]);
	useEffect(() => {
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
	const focusableRenderTooltip = useMemo(() => {
		if (!renderTooltip) return void 0;
		return (params) => {
			const tooltipContent = renderTooltip(params);
			if (selectedIndex !== void 0) return /* @__PURE__ */ jsx("div", {
				ref: tooltipRef,
				tabIndex: -1,
				role: "tooltip",
				"aria-atomic": "true",
				className: clsx(standaloneScopeClass, keyboardFocusedClassName),
				children: tooltipContent
			}, `chart-tooltip-${selectedIndex}`);
			return /* @__PURE__ */ jsx("div", {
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
	return /* @__PURE__ */ jsx(XyChartTooltipOverlay, {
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
	const getChartRoot = useCallback(() => chartRef.current?.closest("[role=\"application\"]") ?? chartRef.current, [chartRef]);
	const focusWithoutScrollIfNeeded = useCallback((element) => {
		if (preventTooltipScroll) element?.focus({ preventScroll: true });
		else element?.focus();
	}, [preventTooltipScroll]);
	const tooltipRef = useCallback((element) => {
		if (element && selectedIndex !== void 0) queueMicrotask(() => {
			if (element.isConnected) focusWithoutScrollIfNeeded(element);
		});
	}, [focusWithoutScrollIfNeeded, selectedIndex]);
	const previousTotalPoints = useRef(totalPoints);
	const previousVisibleSeriesKey = useRef(visibleSeriesKey);
	useEffect(() => {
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
	const onChartFocus = useCallback((event) => {
		if (event.currentTarget.contains(event.relatedTarget)) return;
		if (!isNavigating && selectedIndex !== void 0) setSelectedIndex(0);
	}, [
		isNavigating,
		selectedIndex,
		setSelectedIndex
	]);
	const pointerIndex = useRef(void 0);
	const onChartPointerMove = useCallback((index) => {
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
		onChartBlur: useCallback((event) => {
			setIsNavigating(false);
			if (!event.currentTarget.contains(event.relatedTarget)) pointerIndex.current = void 0;
		}, [setIsNavigating]),
		onChartKeyDown: useCallback((event) => {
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
export { AccessibleTooltip, XYChartTooltip, useKeyboardNavigation };

//# sourceMappingURL=xy-chart-tooltip.js.map