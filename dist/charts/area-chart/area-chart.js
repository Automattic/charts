import { formatNumberCompact } from "@automattic/number-formatters";
import { AnimatedAreaSeries, AnimatedAreaStack, Axis, Grid, XYChart } from "@visx/xychart";
import { __ } from "@wordpress/i18n";
import clsx from "clsx";
import { forwardRef, useCallback, useContext, useImperativeHandle, useMemo, useRef, useState } from "react";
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
import { renderDefaultTooltip } from "../line-chart/line-chart.js";
import { useChartChildren } from "../private/chart-composition/use-chart-children.js";
import { ChartInstanceContext } from "../private/chart-instance-context/chart-instance-context.js";
import { ChartLayout } from "../private/chart-layout/chart-layout.js";
import { useSeriesEmphasis } from "../private/series-emphasis.js";
import { getAllHiddenMessage } from "../private/svg-empty-state/get-all-hidden-message.js";
import { SvgEmptyState } from "../private/svg-empty-state/svg-empty-state.js";
import { TickDecimals, hasOnlyWholeNumbers } from "../private/tick-decimals.js";
import { getCurveType } from "../private/time-axis.js";
import { buildTimeAxisOptions } from "../private/time-axis-options.js";
import { useCompactWhenShort } from "../private/use-compact-when-short.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import { ZoomClip, ZoomResetButton, ZoomSelectionRect, useXZoom } from "../private/x-zoom/x-zoom.js";
import xy_plot_module_default from "../private/xy-plot/xy-plot.module.scss.js";
import area_chart_module_default from "./area-chart.module.scss.js";
import { AreaChartScalesRef, HoverGlyphs } from "./private/overlays.js";
import { validateData } from "./private/validate-data.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/charts/area-chart/area-chart.tsx
const AreaChartInternal = forwardRef(({ data, ariaLabel, chartId: providedChartId, width, height, className, margin, withTooltips = true, withTooltipCrosshairs, showLegend = false, legend = {}, stacked = true, stackOffset = "none", smoothing = true, curveType, fillOpacity, withStroke, renderTooltip = renderDefaultTooltip, animation, options = {}, onPointerDown, onPointerUp, onPointerMove, onPointerOut, zoomable = false, rescaleYOnVisibilityChange = true, defaultHiddenSeries, emphasizedSeries, children, gridVisibility, gap = "md", compactWhenShort = false }, ref) => {
	const legendInteractive = legend.interactive ?? false;
	const legendShape = legend.shape ?? "rect";
	const legendPosition = legend.position ?? "bottom";
	const formatting = useChartFormatting();
	const theme = useXYChartTheme(data);
	const chartId = useChartId(providedChartId);
	const hiddenSeries = useDefaultHiddenSeries(chartId, defaultHiddenSeries);
	const getSeriesOpacity = useSeriesEmphasis(data, emphasizedSeries);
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
	const { legendChildren, nonLegendChildren } = useChartChildren(children, "AreaChart");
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
	const allSeriesHidden = useMemo(() => seriesWithVisibility.every(({ isVisible }) => !isVisible), [seriesWithVisibility]);
	const visibleDataSeries = useMemo(() => dataSorted.filter((series) => isSeriesVisible(series.label)), [dataSorted, isSeriesVisible]);
	const hasWholeNumberValues = useMemo(() => (!stacked || stackOffset === "none") && hasOnlyWholeNumbers(visibleDataSeries), [
		visibleDataSeries,
		stacked,
		stackOffset
	]);
	const visibleSeriesKey = useMemo(() => JSON.stringify(visibleDataSeries.map((series) => series.label)), [visibleDataSeries]);
	const stops = useMemo(() => getKeyboardStops(visibleDataSeries), [visibleDataSeries]);
	const { tooltipRef, onChartFocus, onChartBlur, onChartKeyDown } = useKeyboardNavigation({
		selectedIndex,
		setSelectedIndex,
		isNavigating,
		setIsNavigating,
		chartRef,
		totalPoints: stops.count,
		visibleSeriesKey
	});
	const fixedYDomain = useMemo(() => {
		if (rescaleYOnVisibilityChange || !dataSorted.length || !dataSorted[0].data.length || stacked && stackOffset !== "none") return;
		if (stacked) {
			const numPoints = Math.max(...dataSorted.map((s) => s.data.length));
			let posMax = 0;
			let negMin = 0;
			for (let i = 0; i < numPoints; i++) {
				let posSum = 0;
				let negSum = 0;
				for (const series of dataSorted) {
					const v = Number(series.data[i]?.value);
					if (Number.isNaN(v)) continue;
					if (v >= 0) posSum += v;
					else negSum += v;
				}
				if (posSum > posMax) posMax = posSum;
				if (negSum < negMin) negMin = negSum;
			}
			return [negMin, posMax];
		}
		let max = -1e400;
		let min = 1e400;
		for (const series of dataSorted) for (const point of series.data) {
			const v = Number(point?.value);
			if (!Number.isNaN(v)) {
				if (v > max) max = v;
				if (v < min) min = v;
			}
		}
		if (max === -1e400) return void 0;
		return [Math.min(0, min), max];
	}, [
		dataSorted,
		stacked,
		stackOffset,
		rescaleYOnVisibilityChange
	]);
	const chartOptions = useMemo(() => {
		return {
			axis: {
				x: {
					...buildTimeAxisOptions({
						dataSorted,
						width,
						axisOptions: options?.axis?.x,
						scaleDomain: options?.xScale?.domain,
						zoomDomain: zoom.domain,
						formatting
					}),
					...isCompact && { display: false }
				},
				y: {
					orientation: "left",
					numTicks: 4,
					tickFormat: formatNumberCompact,
					display: true,
					...options?.axis?.y,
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
				zero: stacked,
				...fixedYDomain ? { domain: fixedYDomain } : {},
				...options?.yScale
			}
		};
	}, [
		options,
		dataSorted,
		width,
		stacked,
		fixedYDomain,
		zoom.domain,
		formatting,
		isCompact
	]);
	const defaultMargin = useChartMargin(height, chartOptions, dataSorted, theme);
	const error = validateData(dataSorted);
	const isDataValid = !error;
	const legendOptions = useMemo(() => ({
		withGlyph: false,
		glyphSize: 0,
		collapseGroups: legend.collapseGroups ?? false,
		comparisonItem: legend.comparisonItem ?? false,
		comparisonSeriesItems: legend.comparisonSeriesItems
	}), [
		legend.collapseGroups,
		legend.comparisonItem,
		legend.comparisonSeriesItems
	]);
	const legendItems = useChartLegendItems(dataSorted, legendOptions, legendShape);
	const chartMetadata = useMemo(() => ({
		stacked,
		stackOffset,
		smoothing,
		curveType
	}), [
		stacked,
		stackOffset,
		smoothing,
		curveType
	]);
	useChartRegistration({
		chartId,
		legendItems,
		chartType: "area",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = usePrefersReducedMotion();
	const animationEnabled = !!animation && !prefersReducedMotion;
	const accessors = {
		xAccessor: (d) => d?.date,
		yAccessor: (d) => d?.value
	};
	const zeroYAccessor = useCallback(() => 0, []);
	const visibleLabels = useMemo(() => new Set(seriesWithVisibility.filter((s) => s.isVisible).map((s) => s.series.label)), [seriesWithVisibility]);
	const bucketInfo = useMemo(() => getBucketInfo(dataSorted.filter((series) => visibleLabels.has(series.label)), options?.axis?.x?.tickResolution), [
		dataSorted,
		visibleLabels,
		options?.axis?.x?.tickResolution
	]);
	const filteredRenderTooltip = useCallback((params) => {
		const datumByKey = params?.tooltipData?.datumByKey;
		if (!datumByKey) return renderTooltip({
			...params,
			bucketInfo
		});
		const filtered = Object.fromEntries(Object.entries(datumByKey).filter(([key]) => visibleLabels.has(key)));
		if (Object.keys(filtered).length === 0) return null;
		const nearestDatum = params?.tooltipData?.nearestDatum;
		const nextNearest = nearestDatum && visibleLabels.has(nearestDatum.key) ? nearestDatum : {
			...Object.values(filtered)[0],
			distance: nearestDatum?.distance ?? 0
		};
		return renderTooltip({
			...params,
			bucketInfo,
			tooltipData: {
				...params.tooltipData,
				datumByKey: filtered,
				nearestDatum: nextNearest
			}
		});
	}, [
		renderTooltip,
		visibleLabels,
		bucketInfo
	]);
	const resolvedFillOpacity = fillOpacity ?? (stacked ? .85 : .4);
	const resolvedWithStroke = withStroke ?? !stacked;
	if (error) return /* @__PURE__ */ jsx("div", {
		className: clsx("area-chart", area_chart_module_default["area-chart"]),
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
		className: area_chart_module_default["area-chart__legend"],
		shape: legendShape,
		chartId,
		interactive: legendInteractive
	});
	const visibleSeries = seriesWithVisibility.filter(({ isVisible }) => isVisible);
	const curve = getCurveType(curveType, smoothing);
	const renderSeries = ({ series: seriesData, index, isVisible }) => {
		const { color, lineStyles } = getElementStyles({
			data: seriesData,
			index
		});
		const opacity = getSeriesOpacity(seriesData.label);
		return /* @__PURE__ */ jsx(AnimatedAreaSeries, {
			dataKey: seriesData?.label,
			data: seriesData.data,
			xAccessor: accessors.xAccessor,
			yAccessor: isVisible ? accessors.yAccessor : zeroYAccessor,
			fill: color,
			fillOpacity: resolvedFillOpacity,
			opacity,
			...stacked ? {} : {
				renderLine: resolvedWithStroke,
				curve
			},
			lineProps: {
				stroke: color,
				...lineStyles,
				...opacity === void 0 ? {} : { opacity }
			}
		}, seriesData?.label || index);
	};
	return /* @__PURE__ */ jsx(ChartInstanceContext.Provider, {
		value: {
			chartId,
			chartRef: internalChartRef,
			isSeriesVisible,
			chartWidth: width,
			chartHeight: measuredChartHeight || 0,
			legendItems,
			chartType: "area"
		},
		children: /* @__PURE__ */ jsx(ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren: isCompact ? [] : legendChildren,
			gap,
			className: clsx("area-chart", area_chart_module_default["area-chart"], { [area_chart_module_default["area-chart--animated"]]: animationEnabled }, className),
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
					"aria-label": ariaLabel ?? __("Area chart", "jetpack-charts"),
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
							onPointerDown: zoom.handlers.onPointerDown,
							onPointerUp: zoom.handlers.onPointerUp,
							onPointerMove: zoom.handlers.onPointerMove,
							onPointerOut,
							pointerEventsDataKey: "nearest",
							children: [
								/* @__PURE__ */ jsx(TickDecimals, {
									axis: "y",
									numTicks: chartOptions.axis.y.numTicks,
									decimals: hasWholeNumberValues && !chartOptions.axis.y.tickValues && !options?.yScale?.domain ? 0 : void 0,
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
								/* @__PURE__ */ jsxs(ZoomClip, {
									active: zoomable,
									chartId,
									children: [!allSeriesHidden && stacked && /* @__PURE__ */ jsx(AnimatedAreaStack, {
										curve,
										offset: stackOffset,
										renderLine: resolvedWithStroke,
										children: seriesWithVisibility.map(renderSeries)
									}), !allSeriesHidden && !stacked && seriesWithVisibility.map(renderSeries)]
								}),
								withTooltips && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(XYChartTooltip, {
									detectBounds: true,
									snapTooltipToDatumX: true,
									snapTooltipToDatumY: !stacked,
									renderTooltip: filteredRenderTooltip,
									showVerticalCrosshair: withTooltipCrosshairs?.showVertical,
									showHorizontalCrosshair: withTooltipCrosshairs?.showHorizontal,
									selectedIndex,
									tooltipRef,
									keyboardFocusedClassName: area_chart_module_default["area-chart__tooltip--keyboard-focused"],
									series: visibleDataSeries
								}), /* @__PURE__ */ jsx(HoverGlyphs, {
									visibleSeries,
									stacked,
									stackOffset,
									getElementStyles,
									strokeColor: theme.backgroundColor
								})] }),
								/* @__PURE__ */ jsx(AreaChartScalesRef, {
									chartRef: internalChartRef,
									width,
									height: height || chartHeight,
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
const AreaChartWithProvider = forwardRef((props, ref) => {
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(AreaChartInternal, {
		...props,
		ref
	});
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(AreaChartInternal, {
		...props,
		ref
	}) });
});
AreaChartWithProvider.displayName = "AreaChart";
const AreaChart = attachSubComponents(AreaChartWithProvider, { Legend });
const AreaChartResponsive = attachSubComponents(withResponsive(AreaChartWithProvider), { Legend });
export { AreaChart as AreaChartUnresponsive, AreaChartResponsive as default };

//# sourceMappingURL=area-chart.js.map