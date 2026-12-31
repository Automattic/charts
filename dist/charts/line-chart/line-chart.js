import { formatNumberCompact } from "@automattic/number-formatters";
import { LinearGradient } from "@visx/gradient";
import { scaleCanBeZeroed } from "@visx/scale";
import { AreaSeries, Axis, DataContext, Grid, XYChart } from "@visx/xychart";
import { __ } from "@wordpress/i18n";
import { Stack } from "@wordpress/ui";
import clsx from "clsx";
import { createElement, forwardRef, useCallback, useContext, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Legend } from "../../components/legend/legend.js";
import { useChartLegendItems } from "../../components/legend/hooks/use-chart-legend-items.js";
import { XYChartTooltip, useKeyboardNavigation } from "../../components/tooltip/xy-chart-tooltip.js";
import { getKeyboardStops } from "../../components/tooltip/private/keyboard-stops.js";
import { useXYChartTheme } from "../../hooks/use-xychart-theme.js";
import { useChartDataTransform } from "../../hooks/use-chart-data-transform.js";
import { useChartMargin } from "../../hooks/use-chart-margin.js";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion.js";
import { GlobalChartsContext, GlobalChartsProvider } from "../../providers/chart-context/global-charts-provider.js";
import { useChartFormatting } from "../../providers/chart-context/hooks/use-chart-formatting.js";
import { useChartId } from "../../providers/chart-context/hooks/use-chart-id.js";
import { useChartRegistration } from "../../providers/chart-context/hooks/use-chart-registration.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { useDefaultHiddenSeries } from "../../providers/chart-context/hooks/use-default-hidden-series.js";
import { attachSubComponents } from "../../utils/create-composition.js";
import { getBucketInfo } from "../../utils/bucket-info.js";
import { createDateFormatter } from "../../utils/date-formatting.js";
import { useChartChildren } from "../private/chart-composition/use-chart-children.js";
import { ChartInstanceContext } from "../private/chart-instance-context/chart-instance-context.js";
import { ChartLayout } from "../private/chart-layout/chart-layout.js";
import { DateCutoff } from "../private/date-cutoff/date-cutoff.js";
import { DefaultGlyph } from "../private/default-glyph/default-glyph.js";
import { formatReading, isInvalidReading, isReading } from "../private/readings.js";
import { getAllHiddenMessage } from "../private/svg-empty-state/get-all-hidden-message.js";
import { SvgEmptyState } from "../private/svg-empty-state/svg-empty-state.js";
import { TickDecimals, getTickDecimals, getTickDecimalsDomain, hasOnlyWholeNumbers } from "../private/tick-decimals.js";
import { getCurveType } from "../private/time-axis.js";
import { buildTimeAxisOptions } from "../private/time-axis-options.js";
import { useCompactWhenShort } from "../private/use-compact-when-short.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import { ZoomClip, ZoomResetButton, ZoomSelectionRect, useXZoom } from "../private/x-zoom/x-zoom.js";
import xy_plot_module_default from "../private/xy-plot/xy-plot.module.scss.js";
import line_chart_module_default from "./line-chart.module.scss.js";
import LineChartAnnotation from "./private/line-chart-annotation.js";
import LineChartAnnotationsOverlay from "./private/line-chart-annotations-overlay.js";
import LineChartGlyph from "./private/line-chart-glyph.js";
import { NearestPointerEvents } from "./private/nearest-pointer-events.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/charts/line-chart/line-chart.tsx
const defaultRenderGlyph = (props) => {
	return /* @__PURE__ */ createElement(DefaultGlyph, {
		...props,
		key: props.key
	});
};
const toNumber = (val) => {
	const num = typeof val === "number" ? val : parseFloat(val);
	return isNaN(num) ? void 0 : num;
};
const TOOLTIP_DATE = {};
const TOOLTIP_FORMAT_BY_RESOLUTION = {
	hour: {
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric"
	},
	day: TOOLTIP_DATE,
	month: TOOLTIP_DATE,
	year: TOOLTIP_DATE
};
const TooltipDate = ({ date, displayResolution }) => {
	const formatting = useChartFormatting();
	const format = useMemo(() => createDateFormatter(TOOLTIP_FORMAT_BY_RESOLUTION[displayResolution], formatting), [displayResolution, formatting]);
	return /* @__PURE__ */ jsx(Fragment$1, { children: date ? format(date) : null });
};
/**
* Default visx-tooltip render that prints the hovered date as a heading and
* one row per visible series (label + formatted value), sorted descending by
* value. Reused by AreaChart, which has the same multi-series shape.
*
* @param params - visx tooltip data and the chart's optional `bucketInfo`.
* @return Tooltip JSX, or `null` when no datum is hovered.
*/
const renderDefaultTooltip = (params) => {
	const { tooltipData, bucketInfo } = params;
	const nearestDatum = tooltipData?.nearestDatum?.datum;
	if (!nearestDatum) return null;
	const tooltipPoints = Object.entries(tooltipData?.datumByKey || {}).map(([key, { datum }]) => ({
		key,
		value: datum.value ?? null
	})).sort((a, b) => {
		if (a.value === null && b.value === null) return 0;
		if (a.value === null) return 1;
		if (b.value === null) return -1;
		return b.value - a.value;
	});
	return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("div", {
		className: line_chart_module_default["line-chart__tooltip-date"],
		children: /* @__PURE__ */ jsx(TooltipDate, {
			date: nearestDatum.date,
			displayResolution: bucketInfo?.displayResolution ?? "day"
		})
	}), tooltipPoints.map((point) => /* @__PURE__ */ jsxs(Stack, {
		direction: "row",
		align: "center",
		justify: "space-between",
		children: [/* @__PURE__ */ jsxs("span", {
			className: line_chart_module_default["line-chart__tooltip-label"],
			children: [point.key, ":"]
		}), /* @__PURE__ */ jsx("span", {
			className: line_chart_module_default["line-chart__tooltip-value"],
			children: formatReading(point.value)
		})]
	}, point.key))] });
};
const validateData = (data) => {
	if (!data?.length) return __("No data available", "jetpack-charts");
	if (data.some((series) => series.data.some((point) => isInvalidReading(point.value, { allowMissing: true }) || "date" in point && point.date && isNaN(point.date.getTime())))) return __("Invalid data", "jetpack-charts");
	return null;
};
const getFallbackYDomain = (readingExtent, isLogScale) => {
	const emptyDomain = isLogScale ? [1, 10] : [0, 1];
	if (!readingExtent) return emptyDomain;
	const [min, max] = readingExtent;
	if (min !== max || isLogScale) return;
	return min === 0 ? emptyDomain : [Math.min(0, min), Math.max(0, max)];
};
const LineChartScalesRef = ({ chartRef, width, height, margin }) => {
	const context = useContext(DataContext);
	useImperativeHandle(chartRef, () => ({
		getScales: () => {
			if (!context?.xScale || !context?.yScale) return null;
			return {
				xScale: context.xScale,
				yScale: context.yScale
			};
		},
		getChartDimensions: () => ({
			width,
			height,
			margin: margin || {}
		})
	}), [
		context,
		width,
		height,
		margin
	]);
	return null;
};
const LineChartInternal = forwardRef(({ data, ariaLabel, chartId: providedChartId, width, height, className, margin, withTooltips = true, withTooltipCrosshairs, showLegend = false, legend = {}, renderGlyph = defaultRenderGlyph, glyphStyle = {}, withLegendGlyph = false, withGradientFill = false, smoothing = true, curveType, renderTooltip = renderDefaultTooltip, tooltipPlacement, tooltipStyle, withStartGlyphs = false, withEndGlyphs = false, animation, options = {}, onPointerDown = void 0, onPointerUp = void 0, onPointerMove = void 0, onPointerOut = void 0, onDatumActivate = void 0, zoomable = false, rescaleYOnVisibilityChange = true, defaultHiddenSeries, children, gridVisibility, gap = "md", compactWhenShort = false, cutoffDate }, ref) => {
	const legendInteractive = legend.interactive ?? false;
	const legendCollapseGroups = legend.collapseGroups ?? false;
	const legendComparisonItem = legend.comparisonItem ?? false;
	const legendComparisonSeriesItems = legend.comparisonSeriesItems;
	const legendShape = legend.shape ?? "line";
	const legendPosition = legend.position ?? "bottom";
	const formatting = useChartFormatting();
	const theme = useXYChartTheme(data);
	const resolvedBackgroundColor = theme.backgroundColor;
	const chartId = useChartId(providedChartId);
	const hiddenSeries = useDefaultHiddenSeries(chartId, defaultHiddenSeries);
	const isSeriesVisible = useCallback((seriesLabel) => !hiddenSeries.has(seriesLabel), [hiddenSeries]);
	const chartRef = useRef(null);
	const [selectedIndex, setSelectedIndex] = useState(void 0);
	const [isNavigating, setIsNavigating] = useState(false);
	const internalChartRef = useRef(null);
	const zoom = useXZoom({
		enabled: zoomable,
		chartRef: internalChartRef,
		userHandlers: {
			onPointerDown,
			onPointerMove,
			onPointerUp
		}
	});
	const { legendChildren, nonLegendChildren } = useChartChildren(children, "LineChart");
	const { isCompact, compactMargin } = useCompactWhenShort(compactWhenShort, height);
	const [measuredChartHeight, setMeasuredChartHeight] = useState();
	const handleContentHeightChange = useCallback((contentHeight) => {
		setMeasuredChartHeight(contentHeight > 0 ? contentHeight : height);
	}, [height]);
	useImperativeHandle(ref, () => ({
		getScales: () => internalChartRef.current?.getScales() || null,
		getChartDimensions: () => internalChartRef.current?.getChartDimensions() || {
			width: 0,
			height: 0,
			margin: {}
		}
	}), [internalChartRef]);
	const dataSorted = useChartDataTransform(data);
	const { getElementStyles } = useGlobalChartsContext();
	const seriesWithVisibility = useMemo(() => {
		return dataSorted.map((series, index) => ({
			series,
			index,
			isVisible: !hiddenSeries.has(series.label)
		}));
	}, [dataSorted, hiddenSeries]);
	const visibleSeries = useMemo(() => dataSorted.filter((series) => isSeriesVisible(series.label)), [dataSorted, isSeriesVisible]);
	const visibleSeriesKey = useMemo(() => JSON.stringify(visibleSeries.map((series) => series.label)), [visibleSeries]);
	const allSeriesHidden = useMemo(() => {
		return seriesWithVisibility.every(({ isVisible }) => !isVisible);
	}, [seriesWithVisibility]);
	const cutoff = allSeriesHidden ? void 0 : cutoffDate;
	const yDomain = useMemo(() => {
		const includeZero = options?.yScale?.zero === true && scaleCanBeZeroed({ type: options.yScale.type ?? "linear" });
		if (rescaleYOnVisibilityChange && !includeZero) return;
		let min = 1e400;
		let max = -1e400;
		for (const series of dataSorted) {
			if (rescaleYOnVisibilityChange && !isSeriesVisible(series.label)) continue;
			for (const point of series.data ?? []) {
				const value = point?.value;
				if (isReading(value)) {
					min = Math.min(min, value);
					max = Math.max(max, value);
				}
			}
		}
		if (includeZero) {
			if (min === 1e400) return;
			return max === 0 && min === 0 ? [0, 1] : [Math.min(0, min), Math.max(0, max)];
		}
		return min < max ? [min, max] : void 0;
	}, [
		rescaleYOnVisibilityChange,
		dataSorted,
		isSeriesVisible,
		options?.yScale
	]);
	const stops = useMemo(() => getKeyboardStops(visibleSeries), [visibleSeries]);
	const activateSelectedPoint = useCallback((stop) => {
		const match = stops.membersAt(stop)[0];
		if (match) onDatumActivate?.({
			datum: match.datum,
			index: match.index,
			key: match.series.label
		});
	}, [stops, onDatumActivate]);
	const { tooltipRef, onChartFocus, onChartBlur, onChartKeyDown } = useKeyboardNavigation({
		selectedIndex,
		setSelectedIndex,
		isNavigating,
		setIsNavigating,
		chartRef,
		totalPoints: stops.count,
		visibleSeriesKey,
		onActivate: activateSelectedPoint,
		preventTooltipScroll: tooltipPlacement === "below-axis"
	});
	const visibleReadingExtent = useMemo(() => {
		let min = 1e400;
		let max = -1e400;
		for (const series of dataSorted) {
			if (!isSeriesVisible(series.label)) continue;
			for (const point of series.data) {
				const value = point?.value;
				if (isReading(value)) {
					min = Math.min(min, value);
					max = Math.max(max, value);
				}
			}
		}
		return min <= max ? [min, max] : void 0;
	}, [dataSorted, isSeriesVisible]);
	const hasWholeNumberValues = useMemo(() => hasOnlyWholeNumbers(visibleSeries), [visibleSeries]);
	const isLogScale = options?.yScale?.type === "log";
	const callerTickDecimals = isLogScale ? void 0 : options?.axis?.y?.tickDecimals;
	const yTickDecimals = getTickDecimals(hasWholeNumberValues, callerTickDecimals);
	const chartOptions = useMemo(() => {
		const fallbackYDomain = getFallbackYDomain(visibleReadingExtent, isLogScale);
		const { tickDecimals, ...yAxisOptions } = options?.axis?.y ?? {};
		const tickDecimalsDomain = isLogScale || tickDecimals === void 0 || options?.yScale?.domain || yAxisOptions.tickValues ? void 0 : getTickDecimalsDomain(yDomain ?? fallbackYDomain ?? visibleReadingExtent, yTickDecimals);
		return {
			axis: {
				x: {
					...buildTimeAxisOptions({
						dataSorted,
						width,
						axisOptions: options?.axis?.x,
						scaleDomain: options?.xScale?.domain,
						zoomDomain: zoom.domain,
						formatting,
						isSeriesRendered: (series) => isSeriesVisible(series.label)
					}),
					...isCompact && { display: false }
				},
				y: {
					orientation: "left",
					numTicks: 4,
					tickFormat: formatNumberCompact,
					display: true,
					...yAxisOptions,
					...isCompact && { display: false }
				}
			},
			xScale: {
				type: "time",
				...options?.xScale,
				...zoom.domain ? { domain: zoom.domain } : {}
			},
			yScale: {
				type: "linear",
				nice: true,
				zero: false,
				...fallbackYDomain ? { domain: fallbackYDomain } : {},
				...yDomain ? { domain: yDomain } : {},
				...tickDecimalsDomain ? { domain: tickDecimalsDomain } : {},
				...options?.yScale
			}
		};
	}, [
		options,
		dataSorted,
		width,
		zoom.domain,
		yDomain,
		visibleReadingExtent,
		isLogScale,
		yTickDecimals,
		formatting,
		isSeriesVisible,
		isCompact
	]);
	const bucketInfo = useMemo(() => getBucketInfo(visibleSeries, options?.axis?.x?.tickResolution), [visibleSeries, options?.axis?.x?.tickResolution]);
	const tooltipRenderGlyph = useMemo(() => {
		return (props) => {
			const seriesIndex = dataSorted.findIndex((series) => series.label === props.key || series.data.includes(props.datum));
			if (seriesIndex === -1) return null;
			const seriesData = dataSorted[seriesIndex];
			const { color, glyph: themeGlyph } = getElementStyles({
				data: seriesData,
				index: seriesIndex
			});
			const propsWithResolvedColor = {
				...props,
				color
			};
			return themeGlyph ? themeGlyph(propsWithResolvedColor) : renderGlyph(propsWithResolvedColor);
		};
	}, [
		dataSorted,
		renderGlyph,
		getElementStyles
	]);
	const defaultMargin = useChartMargin(height, chartOptions, dataSorted, theme);
	const error = validateData(dataSorted);
	const isDataValid = !error;
	const legendOptions = useMemo(() => ({
		withGlyph: withLegendGlyph,
		glyphSize: Math.max(0, toNumber(glyphStyle?.radius) ?? 4),
		collapseGroups: legendCollapseGroups,
		comparisonItem: legendComparisonItem,
		comparisonSeriesItems: legendComparisonSeriesItems,
		renderGlyph
	}), [
		withLegendGlyph,
		glyphStyle?.radius,
		legendCollapseGroups,
		legendComparisonItem,
		legendComparisonSeriesItems,
		renderGlyph
	]);
	const legendItems = useChartLegendItems(dataSorted, legendOptions, legendShape);
	const chartMetadata = useMemo(() => ({
		withGradientFill,
		smoothing,
		curveType,
		withStartGlyphs,
		withEndGlyphs,
		withLegendGlyph
	}), [
		withGradientFill,
		smoothing,
		curveType,
		withStartGlyphs,
		withEndGlyphs,
		withLegendGlyph
	]);
	useChartRegistration({
		chartId,
		legendItems,
		chartType: "line",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = usePrefersReducedMotion();
	const accessors = {
		xAccessor: (d) => d?.date,
		yAccessor: (d) => d?.value
	};
	const tooltipRenderer = useMemo(() => (params) => renderTooltip({
		...params,
		bucketInfo
	}), [renderTooltip, bucketInfo]);
	if (error) return /* @__PURE__ */ jsx("div", {
		className: clsx("line-chart", line_chart_module_default["line-chart"]),
		children: error
	});
	const legendElement = showLegend && !isCompact && /* @__PURE__ */ jsx(Legend, {
		orientation: legend.orientation ?? "horizontal",
		alignment: legend.alignment ?? "center",
		position: legendPosition,
		labelStyles: legend.labelStyles,
		itemClassName: legend.itemClassName,
		itemStyles: legend.itemStyles,
		shapeStyles: legend.shapeStyles,
		className: line_chart_module_default["line-chart__legend"],
		shape: legendShape,
		chartId,
		interactive: legendInteractive
	});
	return /* @__PURE__ */ jsx(ChartInstanceContext.Provider, {
		value: {
			chartId,
			chartRef: internalChartRef,
			isSeriesVisible,
			chartWidth: width,
			chartHeight: measuredChartHeight || 0,
			legendItems,
			chartType: "line"
		},
		children: /* @__PURE__ */ jsx(ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren: isCompact ? [] : legendChildren,
			gap,
			className: clsx("line-chart", line_chart_module_default["line-chart"], { [line_chart_module_default["line-chart--animated"]]: animation && !prefersReducedMotion }, className),
			style: {
				width,
				height
			},
			trailingContent: nonLegendChildren,
			onContentHeightChange: handleContentHeightChange,
			children: ({ contentHeight }) => {
				const chartHeight = contentHeight > 0 ? contentHeight : height;
				return /* @__PURE__ */ jsx("div", {
					ref: chartRef,
					role: "application",
					"aria-label": ariaLabel ?? __("Line chart", "jetpack-charts"),
					tabIndex: 0,
					onKeyDown: onChartKeyDown,
					onFocus: onChartFocus,
					onBlur: onChartBlur,
					children: chartHeight > 0 && /* @__PURE__ */ jsxs("div", {
						className: xy_plot_module_default["xy-plot"],
						children: [zoomable && zoom.domain && /* @__PURE__ */ jsx(ZoomResetButton, { onClick: zoom.reset }), /* @__PURE__ */ jsxs(XYChart, {
							accessibilityLabel: "",
							theme,
							width,
							height: chartHeight,
							margin: {
								...defaultMargin,
								...compactMargin,
								...margin
							},
							xScale: chartOptions.xScale,
							yScale: chartOptions.yScale,
							onPointerOut,
							children: [
								/* @__PURE__ */ jsx(NearestPointerEvents, { ...zoom.handlers }),
								cutoff && /* @__PURE__ */ jsx(DateCutoff, {
									date: cutoff,
									layer: "shade"
								}),
								/* @__PURE__ */ jsx(TickDecimals, {
									axis: "y",
									numTicks: chartOptions.axis.y.numTicks,
									decimals: !chartOptions.axis.y.tickValues && !options?.yScale?.domain ? yTickDecimals : void 0,
									children: (tickValues) => /* @__PURE__ */ jsxs(Fragment$1, { children: [
										!allSeriesHidden && gridVisibility !== "none" && !isCompact && /* @__PURE__ */ jsx(Grid, {
											columns: false,
											numTicks: chartOptions.axis.y.numTicks,
											tickValues: tickValues ?? chartOptions.axis.y.tickValues
										}),
										!allSeriesHidden && chartOptions.axis.x.display && /* @__PURE__ */ jsx(Axis, { ...chartOptions.axis.x }),
										!allSeriesHidden && chartOptions.axis.y.display && /* @__PURE__ */ jsx(Axis, {
											...chartOptions.axis.y,
											...tickValues ? { tickValues } : {}
										})
									] })
								}),
								allSeriesHidden ? /* @__PURE__ */ jsx(SvgEmptyState, {
									x: width / 2,
									y: chartHeight / 2,
									width,
									height: chartHeight,
									children: getAllHiddenMessage(legendInteractive && !isCompact, "series")
								}) : null,
								/* @__PURE__ */ jsx(ZoomClip, {
									active: zoomable && !!zoom.domain,
									chartId,
									children: seriesWithVisibility.map(({ series: seriesData, index, isVisible }) => {
										if (!isVisible) return null;
										const { color, lineStyles, glyph } = getElementStyles({
											data: seriesData,
											index
										});
										const lineProps = {
											stroke: color,
											...lineStyles
										};
										return /* @__PURE__ */ jsxs("g", { children: [
											withGradientFill && /* @__PURE__ */ jsx(LinearGradient, {
												id: `area-gradient-${chartId}-${index + 1}`,
												from: color,
												fromOpacity: .4,
												toOpacity: .1,
												to: resolvedBackgroundColor,
												...seriesData.options?.gradient,
												children: seriesData.options?.gradient?.stops?.map((stop, stopIndex) => /* @__PURE__ */ jsx("stop", {
													offset: stop.offset,
													stopColor: stop.color || color,
													stopOpacity: stop.opacity ?? 1
												}, `${stop.offset}-${stop.color || color}`))
											}),
											/* @__PURE__ */ jsx(AreaSeries, {
												dataKey: seriesData?.label,
												data: seriesData.data,
												...accessors,
												fill: withGradientFill ? `url(#area-gradient-${chartId}-${index + 1})` : "transparent",
												renderLine: true,
												curve: getCurveType(curveType, smoothing),
												lineProps
											}, seriesData?.label),
											withStartGlyphs && /* @__PURE__ */ jsx(LineChartGlyph, {
												index,
												data: seriesData,
												color,
												renderGlyph: glyph ?? renderGlyph,
												accessors,
												glyphStyle,
												position: "start"
											}),
											withEndGlyphs && /* @__PURE__ */ jsx(LineChartGlyph, {
												index,
												data: seriesData,
												color,
												renderGlyph: glyph ?? renderGlyph,
												accessors,
												glyphStyle,
												position: "end"
											})
										] }, seriesData?.label || index);
									})
								}),
								cutoff && /* @__PURE__ */ jsx(DateCutoff, {
									date: cutoff,
									layer: "line"
								}),
								withTooltips && /* @__PURE__ */ jsx(XYChartTooltip, {
									detectBounds: true,
									snapTooltipToDatumX: true,
									tooltipPlacement,
									style: tooltipStyle,
									snapTooltipToDatumY: true,
									showSeriesGlyphs: true,
									renderTooltip: tooltipRenderer,
									renderGlyph: tooltipRenderGlyph,
									glyphStyle,
									showVerticalCrosshair: withTooltipCrosshairs?.showVertical,
									showHorizontalCrosshair: withTooltipCrosshairs?.showHorizontal,
									verticalCrosshairStyle: withTooltipCrosshairs?.verticalStyle,
									horizontalCrosshairStyle: withTooltipCrosshairs?.horizontalStyle,
									selectedIndex,
									tooltipRef,
									keyboardFocusedClassName: line_chart_module_default["line-chart__tooltip--keyboard-focused"],
									series: visibleSeries
								}),
								/* @__PURE__ */ jsx(LineChartScalesRef, {
									chartRef: internalChartRef,
									width,
									height,
									margin
								}),
								zoomable && /* @__PURE__ */ jsx(ZoomSelectionRect, { drag: zoom.drag })
							]
						})]
					})
				});
			}
		})
	});
});
const LineChartWithProvider = forwardRef((props, ref) => {
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(LineChartInternal, {
		...props,
		ref
	});
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(LineChartInternal, {
		...props,
		ref
	}) });
});
LineChartWithProvider.displayName = "LineChart";
const LineChart = attachSubComponents(LineChartWithProvider, {
	Legend,
	AnnotationsOverlay: LineChartAnnotationsOverlay,
	Annotation: LineChartAnnotation
});
const LineChartResponsive = attachSubComponents(withResponsive(LineChartWithProvider), {
	Legend,
	AnnotationsOverlay: LineChartAnnotationsOverlay,
	Annotation: LineChartAnnotation
});
export { LineChart as LineChartUnresponsive, LineChartResponsive as default, renderDefaultTooltip };

//# sourceMappingURL=line-chart.js.map