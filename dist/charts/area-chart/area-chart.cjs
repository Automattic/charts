const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _automattic_number_formatters = require("@automattic/number-formatters");
let _visx_xychart = require("@visx/xychart");
let _wordpress_i18n = require("@wordpress/i18n");
let clsx = require("clsx");
let react = require("react");
const require_legend = require("../../components/legend/legend.cjs");
const require_use_chart_legend_items = require("../../components/legend/hooks/use-chart-legend-items.cjs");
const require_xy_chart_tooltip = require("../../components/tooltip/xy-chart-tooltip.cjs");
const require_keyboard_stops = require("../../components/tooltip/private/keyboard-stops.cjs");
const require_use_xychart_theme = require("../../hooks/use-xychart-theme.cjs");
const require_use_chart_data_transform = require("../../hooks/use-chart-data-transform.cjs");
const require_use_chart_margin = require("../../hooks/use-chart-margin.cjs");
const require_use_prefers_reduced_motion = require("../../hooks/use-prefers-reduced-motion.cjs");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_use_chart_formatting = require("../../providers/chart-context/hooks/use-chart-formatting.cjs");
const require_use_chart_id = require("../../providers/chart-context/hooks/use-chart-id.cjs");
const require_use_chart_registration = require("../../providers/chart-context/hooks/use-chart-registration.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_use_default_hidden_series = require("../../providers/chart-context/hooks/use-default-hidden-series.cjs");
const require_create_composition = require("../../utils/create-composition.cjs");
const require_bucket_info = require("../../utils/bucket-info.cjs");
const require_line_chart = require("../line-chart/line-chart.cjs");
const require_use_chart_children = require("../private/chart-composition/use-chart-children.cjs");
const require_chart_instance_context = require("../private/chart-instance-context/chart-instance-context.cjs");
const require_chart_layout = require("../private/chart-layout/chart-layout.cjs");
const require_series_emphasis = require("../private/series-emphasis.cjs");
const require_get_all_hidden_message = require("../private/svg-empty-state/get-all-hidden-message.cjs");
const require_svg_empty_state = require("../private/svg-empty-state/svg-empty-state.cjs");
const require_tick_decimals = require("../private/tick-decimals.cjs");
const require_time_axis = require("../private/time-axis.cjs");
const require_time_axis_options = require("../private/time-axis-options.cjs");
const require_use_compact_when_short = require("../private/use-compact-when-short.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_x_zoom = require("../private/x-zoom/x-zoom.cjs");
const require_xy_plot_module = require("../private/xy-plot/xy-plot.module.scss.cjs");
const require_area_chart_module = require("./area-chart.module.scss.cjs");
const require_overlays = require("./private/overlays.cjs");
const require_validate_data = require("./private/validate-data.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/area-chart/area-chart.tsx
const AreaChartInternal = (0, react.forwardRef)(({ data, ariaLabel, chartId: providedChartId, width, height, className, margin, withTooltips = true, withTooltipCrosshairs, showLegend = false, legend = {}, stacked = true, stackOffset = "none", smoothing = true, curveType, fillOpacity, withStroke, renderTooltip = require_line_chart.renderDefaultTooltip, animation, options = {}, onPointerDown, onPointerUp, onPointerMove, onPointerOut, zoomable = false, rescaleYOnVisibilityChange = true, defaultHiddenSeries, emphasizedSeries, children, gridVisibility, gap = "md", compactWhenShort = false }, ref) => {
	const legendInteractive = legend.interactive ?? false;
	const legendShape = legend.shape ?? "rect";
	const legendPosition = legend.position ?? "bottom";
	const formatting = require_use_chart_formatting.useChartFormatting();
	const theme = require_use_xychart_theme.useXYChartTheme(data);
	const chartId = require_use_chart_id.useChartId(providedChartId);
	const hiddenSeries = require_use_default_hidden_series.useDefaultHiddenSeries(chartId, defaultHiddenSeries);
	const getSeriesOpacity = require_series_emphasis.useSeriesEmphasis(data, emphasizedSeries);
	const isSeriesVisible = (0, react.useCallback)((seriesLabel) => !hiddenSeries.has(seriesLabel), [hiddenSeries]);
	const chartRef = (0, react.useRef)(null);
	const [selectedIndex, setSelectedIndex] = (0, react.useState)(void 0);
	const [isNavigating, setIsNavigating] = (0, react.useState)(false);
	const internalChartRef = (0, react.useRef)(null);
	const zoom = require_x_zoom.useXZoom({
		enabled: zoomable,
		chartRef: internalChartRef,
		userHandlers: {
			onPointerDown,
			onPointerMove,
			onPointerUp
		}
	});
	const { legendChildren, nonLegendChildren } = require_use_chart_children.useChartChildren(children, "AreaChart");
	const { isCompact, compactMargin } = require_use_compact_when_short.useCompactWhenShort(compactWhenShort, height);
	const [measuredChartHeight, setMeasuredChartHeight] = (0, react.useState)();
	const handleContentHeightChange = (0, react.useCallback)((contentHeight) => {
		setMeasuredChartHeight(contentHeight > 0 ? contentHeight : height);
	}, [height]);
	(0, react.useImperativeHandle)(ref, () => ({
		getScales: () => internalChartRef.current?.getScales() || null,
		getChartDimensions: () => internalChartRef.current?.getChartDimensions() || {
			width: 0,
			height: 0,
			margin: {}
		}
	}), [internalChartRef]);
	const dataSorted = require_use_chart_data_transform.useChartDataTransform(data);
	const { getElementStyles } = require_use_global_charts_context.useGlobalChartsContext();
	const seriesWithVisibility = (0, react.useMemo)(() => {
		return dataSorted.map((series, index) => ({
			series,
			index,
			isVisible: !hiddenSeries.has(series.label)
		}));
	}, [dataSorted, hiddenSeries]);
	const allSeriesHidden = (0, react.useMemo)(() => seriesWithVisibility.every(({ isVisible }) => !isVisible), [seriesWithVisibility]);
	const visibleDataSeries = (0, react.useMemo)(() => dataSorted.filter((series) => isSeriesVisible(series.label)), [dataSorted, isSeriesVisible]);
	const hasWholeNumberValues = (0, react.useMemo)(() => (!stacked || stackOffset === "none") && require_tick_decimals.hasOnlyWholeNumbers(visibleDataSeries), [
		visibleDataSeries,
		stacked,
		stackOffset
	]);
	const visibleSeriesKey = (0, react.useMemo)(() => JSON.stringify(visibleDataSeries.map((series) => series.label)), [visibleDataSeries]);
	const stops = (0, react.useMemo)(() => require_keyboard_stops.getKeyboardStops(visibleDataSeries), [visibleDataSeries]);
	const { tooltipRef, onChartFocus, onChartBlur, onChartKeyDown } = require_xy_chart_tooltip.useKeyboardNavigation({
		selectedIndex,
		setSelectedIndex,
		isNavigating,
		setIsNavigating,
		chartRef,
		totalPoints: stops.count,
		visibleSeriesKey
	});
	const fixedYDomain = (0, react.useMemo)(() => {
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
	const chartOptions = (0, react.useMemo)(() => {
		return {
			axis: {
				x: {
					...require_time_axis_options.buildTimeAxisOptions({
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
					tickFormat: _automattic_number_formatters.formatNumberCompact,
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
	const defaultMargin = require_use_chart_margin.useChartMargin(height, chartOptions, dataSorted, theme);
	const error = require_validate_data.validateData(dataSorted);
	const isDataValid = !error;
	const legendOptions = (0, react.useMemo)(() => ({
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
	const legendItems = require_use_chart_legend_items.useChartLegendItems(dataSorted, legendOptions, legendShape);
	const chartMetadata = (0, react.useMemo)(() => ({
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
	require_use_chart_registration.useChartRegistration({
		chartId,
		legendItems,
		chartType: "area",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = require_use_prefers_reduced_motion.usePrefersReducedMotion();
	const animationEnabled = !!animation && !prefersReducedMotion;
	const accessors = {
		xAccessor: (d) => d?.date,
		yAccessor: (d) => d?.value
	};
	const zeroYAccessor = (0, react.useCallback)(() => 0, []);
	const visibleLabels = (0, react.useMemo)(() => new Set(seriesWithVisibility.filter((s) => s.isVisible).map((s) => s.series.label)), [seriesWithVisibility]);
	const bucketInfo = (0, react.useMemo)(() => require_bucket_info.getBucketInfo(dataSorted.filter((series) => visibleLabels.has(series.label)), options?.axis?.x?.tickResolution), [
		dataSorted,
		visibleLabels,
		options?.axis?.x?.tickResolution
	]);
	const filteredRenderTooltip = (0, react.useCallback)((params) => {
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
	if (error) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: (0, clsx.default)("area-chart", require_area_chart_module["area-chart"]),
		children: error
	});
	const legendElement = showLegend && !isCompact && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_legend.Legend, {
		orientation: legend.orientation ?? "horizontal",
		alignment: legend.alignment ?? "center",
		position: legendPosition,
		labelStyles: legend.labelStyles,
		itemClassName: legend.itemClassName,
		itemStyles: legend.itemStyles,
		shapeStyles: legend.shapeStyles,
		className: require_area_chart_module["area-chart__legend"],
		shape: legendShape,
		chartId,
		interactive: legendInteractive
	});
	const visibleSeries = seriesWithVisibility.filter(({ isVisible }) => isVisible);
	const curve = require_time_axis.getCurveType(curveType, smoothing);
	const renderSeries = ({ series: seriesData, index, isVisible }) => {
		const { color, lineStyles } = getElementStyles({
			data: seriesData,
			index
		});
		const opacity = getSeriesOpacity(seriesData.label);
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.AnimatedAreaSeries, {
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
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_instance_context.ChartInstanceContext.Provider, {
		value: {
			chartId,
			chartRef: internalChartRef,
			isSeriesVisible,
			chartWidth: width,
			chartHeight: measuredChartHeight || 0,
			legendItems,
			chartType: "area"
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_layout.ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren: isCompact ? [] : legendChildren,
			gap,
			className: (0, clsx.default)("area-chart", require_area_chart_module["area-chart"], { [require_area_chart_module["area-chart--animated"]]: animationEnabled }, className),
			style: {
				width,
				height
			},
			trailingContent: nonLegendChildren,
			onContentHeightChange: handleContentHeightChange,
			children: ({ contentHeight }) => {
				const chartHeight = contentHeight > 0 ? contentHeight : height;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					ref: chartRef,
					role: "application",
					"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Area chart", "jetpack-charts"),
					tabIndex: 0,
					onKeyDown: onChartKeyDown,
					onFocus: onChartFocus,
					onBlur: onChartBlur,
					children: chartHeight > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: require_xy_plot_module["xy-plot"],
						children: [zoomable && zoom.domain && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_x_zoom.ZoomResetButton, { onClick: zoom.reset }), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_visx_xychart.XYChart, {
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
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_tick_decimals.TickDecimals, {
									axis: "y",
									numTicks: chartOptions.axis.y.numTicks,
									decimals: hasWholeNumberValues && !chartOptions.axis.y.tickValues && !options?.yScale?.domain ? 0 : void 0,
									children: (tickValues) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
										!allSeriesHidden && gridVisibility !== "none" && !isCompact && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.Grid, {
											columns: false,
											numTicks: chartOptions.axis.y.numTicks,
											tickValues: tickValues ?? chartOptions.axis.y.tickValues
										}),
										!allSeriesHidden && chartOptions.axis.x.display && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.Axis, { ...chartOptions.axis.x }),
										!allSeriesHidden && chartOptions.axis.y.display && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.Axis, {
											...chartOptions.axis.y,
											...tickValues ? { tickValues } : {}
										})
									] })
								}),
								allSeriesHidden ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_svg_empty_state.SvgEmptyState, {
									x: width / 2,
									y: chartHeight / 2,
									width,
									height: chartHeight,
									children: require_get_all_hidden_message.getAllHiddenMessage(legendInteractive && !isCompact, "series")
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(require_x_zoom.ZoomClip, {
									active: zoomable,
									chartId,
									children: [!allSeriesHidden && stacked && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.AnimatedAreaStack, {
										curve,
										offset: stackOffset,
										renderLine: resolvedWithStroke,
										children: seriesWithVisibility.map(renderSeries)
									}), !allSeriesHidden && !stacked && seriesWithVisibility.map(renderSeries)]
								}),
								withTooltips && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_xy_chart_tooltip.XYChartTooltip, {
									detectBounds: true,
									snapTooltipToDatumX: true,
									snapTooltipToDatumY: !stacked,
									renderTooltip: filteredRenderTooltip,
									showVerticalCrosshair: withTooltipCrosshairs?.showVertical,
									showHorizontalCrosshair: withTooltipCrosshairs?.showHorizontal,
									selectedIndex,
									tooltipRef,
									keyboardFocusedClassName: require_area_chart_module["area-chart__tooltip--keyboard-focused"],
									series: visibleDataSeries
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_overlays.HoverGlyphs, {
									visibleSeries,
									stacked,
									stackOffset,
									getElementStyles,
									strokeColor: theme.backgroundColor
								})] }),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_overlays.AreaChartScalesRef, {
									chartRef: internalChartRef,
									width,
									height: height || chartHeight,
									margin
								}),
								zoomable && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_x_zoom.ZoomSelectionRect, { drag: zoom.drag })
							]
						})]
					})
				});
			}
		})
	});
});
const AreaChartWithProvider = (0, react.forwardRef)((props, ref) => {
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AreaChartInternal, {
		...props,
		ref
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AreaChartInternal, {
		...props,
		ref
	}) });
});
AreaChartWithProvider.displayName = "AreaChart";
const AreaChart = require_create_composition.attachSubComponents(AreaChartWithProvider, { Legend: require_legend.Legend });
const AreaChartResponsive = require_create_composition.attachSubComponents(require_with_responsive.withResponsive(AreaChartWithProvider), { Legend: require_legend.Legend });
exports.AreaChartUnresponsive = AreaChart;
exports.default = AreaChartResponsive;

//# sourceMappingURL=area-chart.cjs.map