const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _automattic_number_formatters = require("@automattic/number-formatters");
let _visx_gradient = require("@visx/gradient");
let _visx_scale = require("@visx/scale");
let _visx_xychart = require("@visx/xychart");
let _wordpress_i18n = require("@wordpress/i18n");
let _wordpress_ui = require("@wordpress/ui");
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
const require_date_formatting = require("../../utils/date-formatting.cjs");
const require_use_chart_children = require("../private/chart-composition/use-chart-children.cjs");
const require_chart_instance_context = require("../private/chart-instance-context/chart-instance-context.cjs");
const require_chart_layout = require("../private/chart-layout/chart-layout.cjs");
const require_date_cutoff = require("../private/date-cutoff/date-cutoff.cjs");
const require_default_glyph = require("../private/default-glyph/default-glyph.cjs");
const require_readings = require("../private/readings.cjs");
const require_get_all_hidden_message = require("../private/svg-empty-state/get-all-hidden-message.cjs");
const require_svg_empty_state = require("../private/svg-empty-state/svg-empty-state.cjs");
const require_tick_decimals = require("../private/tick-decimals.cjs");
const require_time_axis = require("../private/time-axis.cjs");
const require_time_axis_options = require("../private/time-axis-options.cjs");
const require_use_compact_when_short = require("../private/use-compact-when-short.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_x_zoom = require("../private/x-zoom/x-zoom.cjs");
const require_xy_plot_module = require("../private/xy-plot/xy-plot.module.scss.cjs");
const require_line_chart_module = require("./line-chart.module.scss.cjs");
const require_line_chart_annotation = require("./private/line-chart-annotation.cjs");
const require_line_chart_annotations_overlay = require("./private/line-chart-annotations-overlay.cjs");
const require_line_chart_glyph = require("./private/line-chart-glyph.cjs");
const require_nearest_pointer_events = require("./private/nearest-pointer-events.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/line-chart/line-chart.tsx
const defaultRenderGlyph = (props) => {
	return /* @__PURE__ */ (0, react.createElement)(require_default_glyph.DefaultGlyph, {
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
	const formatting = require_use_chart_formatting.useChartFormatting();
	const format = (0, react.useMemo)(() => require_date_formatting.createDateFormatter(TOOLTIP_FORMAT_BY_RESOLUTION[displayResolution], formatting), [displayResolution, formatting]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: date ? format(date) : null });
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
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: require_line_chart_module["line-chart__tooltip-date"],
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TooltipDate, {
			date: nearestDatum.date,
			displayResolution: bucketInfo?.displayResolution ?? "day"
		})
	}), tooltipPoints.map((point) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
		direction: "row",
		align: "center",
		justify: "space-between",
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
			className: require_line_chart_module["line-chart__tooltip-label"],
			children: [point.key, ":"]
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: require_line_chart_module["line-chart__tooltip-value"],
			children: require_readings.formatReading(point.value)
		})]
	}, point.key))] });
};
const validateData = (data) => {
	if (!data?.length) return (0, _wordpress_i18n.__)("No data available", "jetpack-charts");
	if (data.some((series) => series.data.some((point) => require_readings.isInvalidReading(point.value, { allowMissing: true }) || "date" in point && point.date && isNaN(point.date.getTime())))) return (0, _wordpress_i18n.__)("Invalid data", "jetpack-charts");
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
	const context = (0, react.useContext)(_visx_xychart.DataContext);
	(0, react.useImperativeHandle)(chartRef, () => ({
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
const LineChartInternal = (0, react.forwardRef)(({ data, ariaLabel, chartId: providedChartId, width, height, className, margin, withTooltips = true, withTooltipCrosshairs, showLegend = false, legend = {}, renderGlyph = defaultRenderGlyph, glyphStyle = {}, withLegendGlyph = false, withGradientFill = false, smoothing = true, curveType, renderTooltip = renderDefaultTooltip, tooltipPlacement, tooltipStyle, withStartGlyphs = false, withEndGlyphs = false, animation, options = {}, onPointerDown = void 0, onPointerUp = void 0, onPointerMove = void 0, onPointerOut = void 0, onDatumActivate = void 0, zoomable = false, rescaleYOnVisibilityChange = true, defaultHiddenSeries, children, gridVisibility, gap = "md", compactWhenShort = false, cutoffDate }, ref) => {
	const legendInteractive = legend.interactive ?? false;
	const legendCollapseGroups = legend.collapseGroups ?? false;
	const legendComparisonItem = legend.comparisonItem ?? false;
	const legendComparisonSeriesItems = legend.comparisonSeriesItems;
	const legendShape = legend.shape ?? "line";
	const legendPosition = legend.position ?? "bottom";
	const formatting = require_use_chart_formatting.useChartFormatting();
	const theme = require_use_xychart_theme.useXYChartTheme(data);
	const resolvedBackgroundColor = theme.backgroundColor;
	const chartId = require_use_chart_id.useChartId(providedChartId);
	const hiddenSeries = require_use_default_hidden_series.useDefaultHiddenSeries(chartId, defaultHiddenSeries);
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
	const { legendChildren, nonLegendChildren } = require_use_chart_children.useChartChildren(children, "LineChart");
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
	const visibleSeries = (0, react.useMemo)(() => dataSorted.filter((series) => isSeriesVisible(series.label)), [dataSorted, isSeriesVisible]);
	const visibleSeriesKey = (0, react.useMemo)(() => JSON.stringify(visibleSeries.map((series) => series.label)), [visibleSeries]);
	const allSeriesHidden = (0, react.useMemo)(() => {
		return seriesWithVisibility.every(({ isVisible }) => !isVisible);
	}, [seriesWithVisibility]);
	const cutoff = allSeriesHidden ? void 0 : cutoffDate;
	const yDomain = (0, react.useMemo)(() => {
		const includeZero = options?.yScale?.zero === true && (0, _visx_scale.scaleCanBeZeroed)({ type: options.yScale.type ?? "linear" });
		if (rescaleYOnVisibilityChange && !includeZero) return;
		let min = 1e400;
		let max = -1e400;
		for (const series of dataSorted) {
			if (rescaleYOnVisibilityChange && !isSeriesVisible(series.label)) continue;
			for (const point of series.data ?? []) {
				const value = point?.value;
				if (require_readings.isReading(value)) {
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
	const stops = (0, react.useMemo)(() => require_keyboard_stops.getKeyboardStops(visibleSeries), [visibleSeries]);
	const activateSelectedPoint = (0, react.useCallback)((stop) => {
		const match = stops.membersAt(stop)[0];
		if (match) onDatumActivate?.({
			datum: match.datum,
			index: match.index,
			key: match.series.label
		});
	}, [stops, onDatumActivate]);
	const { tooltipRef, onChartFocus, onChartBlur, onChartKeyDown } = require_xy_chart_tooltip.useKeyboardNavigation({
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
	const visibleReadingExtent = (0, react.useMemo)(() => {
		let min = 1e400;
		let max = -1e400;
		for (const series of dataSorted) {
			if (!isSeriesVisible(series.label)) continue;
			for (const point of series.data) {
				const value = point?.value;
				if (require_readings.isReading(value)) {
					min = Math.min(min, value);
					max = Math.max(max, value);
				}
			}
		}
		return min <= max ? [min, max] : void 0;
	}, [dataSorted, isSeriesVisible]);
	const hasWholeNumberValues = (0, react.useMemo)(() => require_tick_decimals.hasOnlyWholeNumbers(visibleSeries), [visibleSeries]);
	const isLogScale = options?.yScale?.type === "log";
	const callerTickDecimals = isLogScale ? void 0 : options?.axis?.y?.tickDecimals;
	const yTickDecimals = require_tick_decimals.getTickDecimals(hasWholeNumberValues, callerTickDecimals);
	const chartOptions = (0, react.useMemo)(() => {
		const fallbackYDomain = getFallbackYDomain(visibleReadingExtent, isLogScale);
		const { tickDecimals, ...yAxisOptions } = options?.axis?.y ?? {};
		const tickDecimalsDomain = isLogScale || tickDecimals === void 0 || options?.yScale?.domain || yAxisOptions.tickValues ? void 0 : require_tick_decimals.getTickDecimalsDomain(yDomain ?? fallbackYDomain ?? visibleReadingExtent, yTickDecimals);
		return {
			axis: {
				x: {
					...require_time_axis_options.buildTimeAxisOptions({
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
					tickFormat: _automattic_number_formatters.formatNumberCompact,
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
	const bucketInfo = (0, react.useMemo)(() => require_bucket_info.getBucketInfo(visibleSeries, options?.axis?.x?.tickResolution), [visibleSeries, options?.axis?.x?.tickResolution]);
	const tooltipRenderGlyph = (0, react.useMemo)(() => {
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
	const defaultMargin = require_use_chart_margin.useChartMargin(height, chartOptions, dataSorted, theme);
	const error = validateData(dataSorted);
	const isDataValid = !error;
	const legendOptions = (0, react.useMemo)(() => ({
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
	const legendItems = require_use_chart_legend_items.useChartLegendItems(dataSorted, legendOptions, legendShape);
	const chartMetadata = (0, react.useMemo)(() => ({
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
	require_use_chart_registration.useChartRegistration({
		chartId,
		legendItems,
		chartType: "line",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = require_use_prefers_reduced_motion.usePrefersReducedMotion();
	const accessors = {
		xAccessor: (d) => d?.date,
		yAccessor: (d) => d?.value
	};
	const tooltipRenderer = (0, react.useMemo)(() => (params) => renderTooltip({
		...params,
		bucketInfo
	}), [renderTooltip, bucketInfo]);
	if (error) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: (0, clsx.default)("line-chart", require_line_chart_module["line-chart"]),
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
		className: require_line_chart_module["line-chart__legend"],
		shape: legendShape,
		chartId,
		interactive: legendInteractive
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_instance_context.ChartInstanceContext.Provider, {
		value: {
			chartId,
			chartRef: internalChartRef,
			isSeriesVisible,
			chartWidth: width,
			chartHeight: measuredChartHeight || 0,
			legendItems,
			chartType: "line"
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_layout.ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren: isCompact ? [] : legendChildren,
			gap,
			className: (0, clsx.default)("line-chart", require_line_chart_module["line-chart"], { [require_line_chart_module["line-chart--animated"]]: animation && !prefersReducedMotion }, className),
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
					"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Line chart", "jetpack-charts"),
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
							onPointerOut,
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_nearest_pointer_events.NearestPointerEvents, { ...zoom.handlers }),
								cutoff && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_date_cutoff.DateCutoff, {
									date: cutoff,
									layer: "shade"
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_tick_decimals.TickDecimals, {
									axis: "y",
									numTicks: chartOptions.axis.y.numTicks,
									decimals: !chartOptions.axis.y.tickValues && !options?.yScale?.domain ? yTickDecimals : void 0,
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
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_x_zoom.ZoomClip, {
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
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", { children: [
											withGradientFill && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_gradient.LinearGradient, {
												id: `area-gradient-${chartId}-${index + 1}`,
												from: color,
												fromOpacity: .4,
												toOpacity: .1,
												to: resolvedBackgroundColor,
												...seriesData.options?.gradient,
												children: seriesData.options?.gradient?.stops?.map((stop, stopIndex) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("stop", {
													offset: stop.offset,
													stopColor: stop.color || color,
													stopOpacity: stop.opacity ?? 1
												}, `${stop.offset}-${stop.color || color}`))
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.AreaSeries, {
												dataKey: seriesData?.label,
												data: seriesData.data,
												...accessors,
												fill: withGradientFill ? `url(#area-gradient-${chartId}-${index + 1})` : "transparent",
												renderLine: true,
												curve: require_time_axis.getCurveType(curveType, smoothing),
												lineProps
											}, seriesData?.label),
											withStartGlyphs && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_line_chart_glyph, {
												index,
												data: seriesData,
												color,
												renderGlyph: glyph ?? renderGlyph,
												accessors,
												glyphStyle,
												position: "start"
											}),
											withEndGlyphs && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_line_chart_glyph, {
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
								cutoff && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_date_cutoff.DateCutoff, {
									date: cutoff,
									layer: "line"
								}),
								withTooltips && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_xy_chart_tooltip.XYChartTooltip, {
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
									keyboardFocusedClassName: require_line_chart_module["line-chart__tooltip--keyboard-focused"],
									series: visibleSeries
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LineChartScalesRef, {
									chartRef: internalChartRef,
									width,
									height,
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
const LineChartWithProvider = (0, react.forwardRef)((props, ref) => {
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LineChartInternal, {
		...props,
		ref
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LineChartInternal, {
		...props,
		ref
	}) });
});
LineChartWithProvider.displayName = "LineChart";
const LineChart = require_create_composition.attachSubComponents(LineChartWithProvider, {
	Legend: require_legend.Legend,
	AnnotationsOverlay: require_line_chart_annotations_overlay,
	Annotation: require_line_chart_annotation.default
});
const LineChartResponsive = require_create_composition.attachSubComponents(require_with_responsive.withResponsive(LineChartWithProvider), {
	Legend: require_legend.Legend,
	AnnotationsOverlay: require_line_chart_annotations_overlay,
	Annotation: require_line_chart_annotation.default
});
exports.LineChartUnresponsive = LineChart;
exports.default = LineChartResponsive;
exports.renderDefaultTooltip = renderDefaultTooltip;

//# sourceMappingURL=line-chart.cjs.map