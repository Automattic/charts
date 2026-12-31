const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _visx_pattern = require("@visx/pattern");
let _visx_xychart = require("@visx/xychart");
let _wordpress_i18n = require("@wordpress/i18n");
let clsx = require("clsx");
let react = require("react");
const require_legend = require("../../components/legend/legend.cjs");
const require_use_chart_legend_items = require("../../components/legend/hooks/use-chart-legend-items.cjs");
const require_xy_chart_tooltip = require("../../components/tooltip/xy-chart-tooltip.cjs");
const require_use_xychart_theme = require("../../hooks/use-xychart-theme.cjs");
const require_use_chart_data_transform = require("../../hooks/use-chart-data-transform.cjs");
const require_use_zero_value_display = require("../../hooks/use-zero-value-display.cjs");
const require_use_chart_margin = require("../../hooks/use-chart-margin.cjs");
const require_use_prefers_reduced_motion = require("../../hooks/use-prefers-reduced-motion.cjs");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_use_chart_id = require("../../providers/chart-context/hooks/use-chart-id.cjs");
const require_use_chart_registration = require("../../providers/chart-context/hooks/use-chart-registration.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_use_default_hidden_series = require("../../providers/chart-context/hooks/use-default-hidden-series.cjs");
const require_create_composition = require("../../utils/create-composition.cjs");
const require_warn_once = require("../../utils/warn-once.cjs");
const require_use_chart_children = require("../private/chart-composition/use-chart-children.cjs");
const require_chart_instance_context = require("../private/chart-instance-context/chart-instance-context.cjs");
const require_chart_layout = require("../private/chart-layout/chart-layout.cjs");
const require_date_cutoff = require("../private/date-cutoff/date-cutoff.cjs");
const require_readings = require("../private/readings.cjs");
const require_series_emphasis = require("../private/series-emphasis.cjs");
const require_get_all_hidden_message = require("../private/svg-empty-state/get-all-hidden-message.cjs");
const require_svg_empty_state = require("../private/svg-empty-state/svg-empty-state.cjs");
const require_tick_decimals = require("../private/tick-decimals.cjs");
const require_use_compact_when_short = require("../private/use-compact-when-short.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_xy_plot_module = require("../private/xy-plot/xy-plot.module.scss.cjs");
const require_bar_chart_module = require("./bar-chart.module.scss.cjs");
require("./constants.cjs");
const require_use_bar_chart_options = require("./private/use-bar-chart-options.cjs");
const require_band_highlight = require("./private/band-highlight.cjs");
const require_band_tooltip = require("./private/band-tooltip.cjs");
const require_bar_layer = require("./private/bar-layer.cjs");
const require_comparison_bars = require("./private/comparison-bars.cjs");
const require_comparison_constants = require("./private/comparison-constants.cjs");
const require_overlap_bars = require("./private/overlap-bars.cjs");
const require_value_domain = require("./private/value-domain.cjs");
const require_slot_tooltip_members = require("./private/slot-tooltip-members.cjs");
const require_use_bar_stops = require("./private/use-bar-stops.cjs");
const require_use_bar_slots = require("./private/use-bar-slots.cjs");
const require_category = require("./private/category.cjs");
const require_use_bar_colors = require("./use-bar-colors.cjs");
const require_use_bar_legend_items = require("./use-bar-legend-items.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/bar-chart/bar-chart.tsx
const validateData = (data) => {
	if (!data?.length) return (0, _wordpress_i18n.__)("No data available", "jetpack-charts");
	if (data.some((series) => series.data.some((point) => require_readings.isInvalidReading(point.value, { allowMissing: true }) || !point.label && (!("date" in point && point.date) || isNaN(point.date.getTime()))))) return (0, _wordpress_i18n.__)("Invalid data", "jetpack-charts");
	return null;
};
const getPatternId = (chartId, index) => `bar-pattern-${chartId}-${index}`;
const renderTooltipRow = (label, value) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
	className: require_bar_chart_module["bar-chart__tooltip-row"],
	children: (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n.__)("%1$s: %2$s", "jetpack-charts"), label, value)
});
const BarChartInternal = (props) => {
	const { data, ariaLabel, chartId: providedChartId, width, height, className, margin, withTooltips = false, showLegend = false, legend = {}, gridVisibility: gridVisibilityProp, renderTooltip, tooltipPlacement, tooltipAnchorTop, tooltipStyle, barClassName, options = {}, orientation = "vertical", layout = "grouped", withPatterns = false, showZeroValues = false, withBandHighlight = false, onBandHighlightChange, defaultHiddenSeries, emphasizedSeries, cutoffDate, animation, children, gap = "md", compactWhenShort = false, onPointerDown, onPointerUp, onDatumActivate } = props;
	const drawsEmphasis = "emphasizedSeries" in props;
	if (layout === "stacked" && showZeroValues) require_warn_once.warnOnce("bar-chart-stacked-zero-values", "BarChart: showZeroValues has no effect in a stacked layout.");
	const valueScaleOptions = orientation === "horizontal" ? options.xScale : options.yScale;
	if (layout === "stacked" && valueScaleOptions?.type && valueScaleOptions.type !== "linear") require_warn_once.warnOnce(`bar-chart-stacked-${valueScaleOptions.type}-scale`, `BarChart: a stacked layout draws on a linear value scale, so the ${valueScaleOptions.type} scale is ignored.`);
	if (layout === "stacked" && valueScaleOptions?.zero === false && !valueScaleOptions.domain) require_warn_once.warnOnce("bar-chart-stacked-zero", "BarChart: every stack starts at zero, so zero: false has no effect in a stacked layout.");
	if (layout === "stacked" && legend.comparisonSeriesItems) require_warn_once.warnOnce("bar-chart-stacked-comparison-series-items", "BarChart: a stacked layout sums its comparisons into one bar, so legend.comparisonSeriesItems is ignored; name that bar with legend.comparisonItem.");
	if (!withTooltips && (withBandHighlight || onBandHighlightChange)) require_warn_once.warnOnce("bar-chart-band-highlight-without-tooltips", "BarChart: withBandHighlight and onBandHighlightChange require withTooltips.");
	const legendInteractive = legend.interactive ?? false;
	const legendCollapseGroups = legend.collapseGroups ?? false;
	const legendComparisonItem = legend.comparisonItem ?? false;
	const legendComparisonSeriesItems = legend.comparisonSeriesItems;
	const horizontal = orientation === "horizontal";
	const isOverlap = layout === "overlap";
	const isStacked = layout === "stacked";
	const chartId = require_use_chart_id.useChartId(providedChartId);
	const hiddenSeries = require_use_default_hidden_series.useDefaultHiddenSeries(chartId, defaultHiddenSeries);
	const isSeriesVisible = (0, react.useCallback)((seriesLabel) => !hiddenSeries.has(seriesLabel), [hiddenSeries]);
	const theme = require_use_xychart_theme.useXYChartTheme(data);
	const dataSorted = require_use_chart_data_transform.useChartDataTransform(data);
	const dataWithVisibleZeros = require_use_zero_value_display.useZeroValueDisplay(dataSorted, {
		enabled: showZeroValues && !isStacked,
		valueAxisLength: horizontal ? width : height
	});
	const { getElementStyles, theme: providerTheme } = require_use_global_charts_context.useGlobalChartsContext();
	const getBarColors = require_use_bar_colors.useBarColors();
	const barColors = (0, react.useMemo)(() => getBarColors(dataSorted, { layout }), [
		layout,
		getBarColors,
		dataSorted
	]);
	if (providerTheme.barChart?.barStyles?.comparison?.opacity !== void 0) require_warn_once.warnOnce("bar-chart-comparison-opacity", "BarChart: theme.barChart.barStyles.comparison.opacity is deprecated. Comparison bars are opaque; leave it unset.");
	const isSeriesRendered = (0, react.useCallback)((series) => isSeriesVisible(series.label), [isSeriesVisible]);
	const hasWholeNumberValues = (0, react.useMemo)(() => require_tick_decimals.hasOnlyWholeNumbers(dataSorted.filter(isSeriesRendered)), [dataSorted, isSeriesRendered]);
	const { isCompact, compactMargin } = require_use_compact_when_short.useCompactWhenShort(compactWhenShort && !horizontal, height);
	const resolvedOptions = (0, react.useMemo)(() => isCompact ? {
		...options,
		axis: {
			...options.axis,
			x: {
				...options.axis?.x,
				display: false
			},
			y: {
				...options.axis?.y,
				display: false
			}
		}
	} : options, [isCompact, options]);
	const seriesWithVisibility = (0, react.useMemo)(() => dataWithVisibleZeros.map((series, index) => ({
		series,
		index,
		isVisible: isSeriesRendered(series)
	})), [dataWithVisibleZeros, isSeriesRendered]);
	const primaryEntries = (0, react.useMemo)(() => seriesWithVisibility.filter(({ isVisible, series }) => isVisible && series.options?.type !== "comparison"), [seriesWithVisibility]);
	const barSlots = require_use_bar_slots.useBarSlots(layout, seriesWithVisibility);
	const allSeriesHidden = barSlots?.kind === "stacked" ? barSlots.entries.length === 0 : seriesWithVisibility.every(({ isVisible }) => !isVisible);
	const cutoff = horizontal || allSeriesHidden ? void 0 : cutoffDate;
	const hasComparisonTotal = !!barSlots?.slotKeys.includes(require_overlap_bars.COMPARISON_SLOT);
	const legendOptions = (0, react.useMemo)(() => ({
		collapseGroups: legendCollapseGroups,
		comparisonItem: isStacked && !hasComparisonTotal ? false : legendComparisonItem,
		comparisonSeriesItems: legendComparisonSeriesItems,
		layout
	}), [
		legendCollapseGroups,
		legendComparisonItem,
		legendComparisonSeriesItems,
		layout,
		isStacked,
		hasComparisonTotal
	]);
	const legendItems = require_use_bar_legend_items.useBarLegendItems(dataSorted, legendOptions);
	const chartOptions = require_use_bar_chart_options.useBarChartOptions(dataWithVisibleZeros, horizontal, resolvedOptions, isSeriesRendered, barSlots?.kind === "stacked" ? barSlots.stack : void 0);
	const valueAxis = horizontal ? chartOptions.axis.x : chartOptions.axis.y;
	const callerValueDomain = horizontal ? options.xScale?.domain : options.yScale?.domain;
	const valueTickDecimals = require_tick_decimals.getTickDecimals(hasWholeNumberValues, chartOptions.valueTickDecimals);
	const tickDecimalsProps = {
		axis: horizontal ? "x" : "y",
		numTicks: valueAxis.numTicks,
		decimals: !valueAxis.tickValues && !callerValueDomain ? valueTickDecimals : void 0
	};
	const defaultMargin = require_use_chart_margin.useChartMargin(height, chartOptions, dataSorted, theme, horizontal);
	const chartRef = (0, react.useRef)(null);
	const { legendChildren, nonLegendChildren } = require_use_chart_children.useChartChildren(children, "BarChart");
	const [measuredChartHeight, setMeasuredChartHeight] = (0, react.useState)();
	const handleContentHeightChange = (0, react.useCallback)((contentHeight) => {
		setMeasuredChartHeight(contentHeight > 0 ? contentHeight : height);
	}, [height]);
	const [selectedIndex, setSelectedIndex] = (0, react.useState)(void 0);
	const [isNavigating, setIsNavigating] = (0, react.useState)(false);
	const primaryKeys = (0, react.useMemo)(() => primaryEntries.map(({ series }) => series.label), [primaryEntries]);
	const stops = require_use_bar_stops.useBarStops(barSlots, primaryEntries);
	const { barAt, stopOf } = stops;
	const activateSelectedBar = (0, react.useCallback)((stop) => {
		const bar = barAt(stop);
		if (bar) onDatumActivate?.(bar);
	}, [barAt, onDatumActivate]);
	const { tooltipRef, onChartFocus, onChartBlur, onChartKeyDown, onChartPointerMove } = require_xy_chart_tooltip.useKeyboardNavigation({
		selectedIndex,
		setSelectedIndex,
		isNavigating,
		setIsNavigating,
		chartRef,
		totalPoints: stops.count,
		onActivate: activateSelectedBar,
		visibleSeriesKey: stops.key
	});
	const handlePointerMove = (0, react.useCallback)(({ key, index }) => {
		const stop = stopOf(key, index);
		if (stop !== void 0) onChartPointerMove(stop);
	}, [stopOf, onChartPointerMove]);
	const comparisonEntries = (0, react.useMemo)(() => {
		if (barSlots) return [];
		const primaryByGroup = new Map(primaryEntries.map(({ series, index }) => [series.group, {
			label: series.label,
			index
		}]));
		const entries = [];
		seriesWithVisibility.forEach(({ series, index, isVisible }) => {
			if (!isVisible || series.options?.type !== "comparison") return;
			const primary = primaryByGroup.get(series.group) ?? (primaryEntries.length === 1 ? {
				label: primaryEntries[0].series.label,
				index: primaryEntries[0].index
			} : void 0);
			if (!primary || !primaryKeys.includes(primary.label)) return;
			entries.push({
				series,
				index,
				primaryKey: primary.label
			});
		});
		return entries;
	}, [
		barSlots,
		seriesWithVisibility,
		primaryEntries,
		primaryKeys
	]);
	const comparisonWidthFactor = (0, react.useMemo)(() => {
		if (comparisonEntries.length === 0) return void 0;
		return getElementStyles({
			data: comparisonEntries[0].series,
			index: comparisonEntries[0].index
		}).barStyles?.widthFactor ?? 1.5;
	}, [comparisonEntries, getElementStyles]);
	const groupPadding = (0, react.useMemo)(() => {
		const basePadding = chartOptions.barGroup.padding;
		if (!comparisonWidthFactor || comparisonWidthFactor <= 1) return basePadding;
		const p = 1 - (1 - require_comparison_constants.COMPARISON_INNER_GAP) / comparisonWidthFactor;
		return Math.min(Math.max(p, basePadding), require_comparison_constants.MAX_GROUP_PADDING);
	}, [chartOptions.barGroup.padding, comparisonWidthFactor]);
	const { xScale, yScale } = (0, react.useMemo)(() => {
		if (comparisonEntries.length === 0) return {
			xScale: chartOptions.xScale,
			yScale: chartOptions.yScale
		};
		const tighten = (scale) => ({
			...scale,
			paddingInner: (scale.paddingInner ?? .1) * require_comparison_constants.COMPARISON_TICK_GAP_FACTOR
		});
		return horizontal ? {
			xScale: chartOptions.xScale,
			yScale: tighten(chartOptions.yScale)
		} : {
			xScale: tighten(chartOptions.xScale),
			yScale: chartOptions.yScale
		};
	}, [
		comparisonEntries.length,
		chartOptions.xScale,
		chartOptions.yScale,
		horizontal
	]);
	const getSeriesOpacity = require_series_emphasis.useSeriesEmphasis(data, emphasizedSeries);
	const getBarOpacity = (0, react.useCallback)((label) => {
		if (label !== "a8c-charts-comparison-total") return getSeriesOpacity(label);
		return data.some((series) => series.options?.type === "comparison" && getSeriesOpacity(series.label) === void 0) ? void 0 : getSeriesOpacity(label);
	}, [getSeriesOpacity, data]);
	const getBarBackground = (0, react.useCallback)((index) => (datum) => withPatterns ? `url(#${getPatternId(chartId, index)})` : datum.color ?? barColors[index] ?? "", [
		withPatterns,
		barColors,
		chartId
	]);
	const resolveComparisonFill = (0, react.useCallback)((entry, datum) => withPatterns ? `url(#${getPatternId(chartId, entry.index)})` : datum.color ?? barColors[entry.index] ?? "", [
		withPatterns,
		chartId,
		barColors
	]);
	const renderOverlapTooltip = (0, react.useCallback)(({ tooltipData }) => {
		const nearestDatum = tooltipData?.nearestDatum?.datum;
		if (!nearestDatum) return null;
		const datumByKey = tooltipData?.datumByKey ?? {};
		const categoryLabel = chartOptions.tooltip.labelFormatter(nearestDatum.label || (nearestDatum.date ? nearestDatum.date.getTime() : 0), 0, []);
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: require_bar_chart_module["bar-chart__tooltip"],
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: require_bar_chart_module["bar-chart__tooltip-header"],
				children: categoryLabel
			}), dataSorted.flatMap(({ label }) => {
				const datum = datumByKey[label]?.datum;
				return datum ? [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(react.Fragment, { children: renderTooltipRow(label, require_readings.formatReading(datum.value)) }, label)] : [];
			})]
		});
	}, [chartOptions.tooltip, dataSorted]);
	const comparisonTotalLabel = require_use_chart_legend_items.getComparisonItemLabel(legendComparisonItem);
	const renderStackedTooltip = (0, react.useCallback)(({ tooltipData }) => {
		const nearestDatum = tooltipData?.nearestDatum?.datum;
		if (!nearestDatum || barSlots?.kind !== "stacked") return null;
		const datumByKey = tooltipData?.datumByKey ?? {};
		const categoryLabel = chartOptions.tooltip.labelFormatter(nearestDatum.label || (nearestDatum.date ? nearestDatum.date.getTime() : 0), 0, []);
		const datumOf = ({ series }) => {
			const datum = datumByKey[series.label]?.datum;
			return datum ? [{
				label: series.label,
				datum
			}] : [];
		};
		const isPrimary = ({ series }) => barSlots.slotOf(series.label) !== require_overlap_bars.COMPARISON_SLOT;
		const rows = barSlots.entries.filter(isPrimary).reverse().flatMap(datumOf);
		const comparisonRows = barSlots.entries.filter((entry) => !isPrimary(entry)).flatMap(datumOf).filter(({ datum }) => require_value_domain.isBarRendered(datum));
		const readings = rows.filter(({ datum }) => require_value_domain.isBarRendered(datum)).length;
		const [negative, positive] = barSlots.stack.extentAt(nearestDatum);
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: require_bar_chart_module["bar-chart__tooltip"],
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: require_bar_chart_module["bar-chart__tooltip-header"],
					children: categoryLabel
				}),
				rows.map(({ label, datum }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react.Fragment, { children: renderTooltipRow(label, require_readings.formatReading(datum.value)) }, label)),
				readings > 1 && renderTooltipRow((0, _wordpress_i18n.__)("Total", "jetpack-charts"), require_readings.formatReading(negative + positive)),
				comparisonRows.map(({ label, datum }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react.Fragment, { children: renderTooltipRow(comparisonTotalLabel, require_readings.formatReading(datum.value)) }, label))
			]
		});
	}, [
		chartOptions.tooltip,
		barSlots,
		comparisonTotalLabel
	]);
	const renderDefaultTooltip = (0, react.useCallback)(({ tooltipData }) => {
		const nearestDatum = tooltipData?.nearestDatum?.datum;
		if (!nearestDatum) return null;
		const primaryKey = tooltipData?.nearestDatum?.key;
		const categoryLabel = chartOptions.tooltip.labelFormatter(nearestDatum.label || (nearestDatum.date ? nearestDatum.date.getTime() : 0), 0, []);
		const comparisonEntry = comparisonEntries.find((entry) => entry.primaryKey === primaryKey);
		const comparisonDatum = comparisonEntry?.series.data.find((point) => require_category.isSameCategory(point, nearestDatum));
		if (comparisonEntry && comparisonDatum) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: require_bar_chart_module["bar-chart__tooltip"],
			children: [
				/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: require_bar_chart_module["bar-chart__tooltip-header"],
					children: categoryLabel
				}),
				renderTooltipRow(primaryKey, require_readings.formatReading(nearestDatum.value)),
				renderTooltipRow(comparisonEntry.series.label, require_readings.formatReading(comparisonDatum.value))
			]
		});
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
			className: require_bar_chart_module["bar-chart__tooltip"],
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: require_bar_chart_module["bar-chart__tooltip-header"],
				children: primaryKey
			}), renderTooltipRow(categoryLabel, require_readings.formatReading(nearestDatum.value))]
		});
	}, [chartOptions.tooltip, comparisonEntries]);
	const patternTypes = (0, react.useMemo)(() => {
		const primaries = dataSorted.filter((series) => !require_overlap_bars.isComparisonSeries(series));
		return dataSorted.map((series, index) => {
			if (!isStacked) return index;
			return require_overlap_bars.isComparisonSeries(series) ? primaries.length : primaries.indexOf(series);
		});
	}, [dataSorted, isStacked]);
	const renderPattern = (0, react.useCallback)((index, color) => {
		const patternType = (patternTypes[index] ?? index) % 4;
		const id = getPatternId(chartId, index);
		const commonProps = {
			id,
			stroke: "white",
			strokeWidth: 1,
			background: color
		};
		switch (patternType) {
			case 0:
			default: return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_pattern.PatternLines, {
				...commonProps,
				width: 5,
				height: 5,
				orientation: ["diagonal"]
			}, id);
			case 1: return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_pattern.PatternCircles, {
				...commonProps,
				width: 6,
				height: 6,
				fill: "white"
			}, id);
			case 2: return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_pattern.PatternWaves, {
				...commonProps,
				width: 4,
				height: 4
			}, id);
			case 3: return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_pattern.PatternHexagons, {
				...commonProps,
				size: 8,
				height: 3
			}, id);
		}
	}, [chartId, patternTypes]);
	const createPatternBorderStyle = (0, react.useCallback)((index, color) => {
		const patternId = getPatternId(chartId, index);
		return `
			.visx-bar[fill="url(#${patternId})"],
			.bar-chart__comparison-bar[fill="url(#${patternId})"] {
				stroke: ${color};
				stroke-width: 1;
				}
			`;
	}, [chartId]);
	const barBandSlots = (0, react.useMemo)(() => barSlots && {
		keys: barSlots.slotKeys,
		slotOf: barSlots.slotOf,
		stack: barSlots.kind === "stacked" ? barSlots.stack : void 0
	}, [barSlots]);
	const selectedSlot = (0, react.useMemo)(() => require_use_bar_slots.getSelectedSlot(barSlots, selectedIndex), [barSlots, selectedIndex]);
	const selectedGroup = (0, react.useMemo)(() => {
		const stop = barSlots || selectedIndex === void 0 ? void 0 : barAt(selectedIndex);
		if (!stop) return;
		return require_use_bar_slots.membersAt(primaryEntries, stop.datum, stop.key);
	}, [
		barSlots,
		selectedIndex,
		barAt,
		primaryEntries
	]);
	const selectedMembers = selectedSlot?.members ?? selectedGroup;
	const selectedBar = (0, react.useMemo)(() => {
		if (barSlots) return selectedSlot;
		const bar = selectedIndex === void 0 ? void 0 : barAt(selectedIndex);
		return bar && require_value_domain.isBarRendered(bar.datum) ? {
			data: [bar.datum],
			slotKey: bar.key,
			thickness: 1
		} : void 0;
	}, [
		barSlots,
		selectedSlot,
		selectedIndex,
		barAt
	]);
	const error = validateData(dataSorted);
	const isDataValid = !error;
	const chartMetadata = (0, react.useMemo)(() => ({
		orientation,
		withPatterns
	}), [orientation, withPatterns]);
	require_use_chart_registration.useChartRegistration({
		chartId,
		legendItems,
		chartType: "bar",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = require_use_prefers_reduced_motion.usePrefersReducedMotion();
	if (error) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: (0, clsx.default)("bar-chart", require_bar_chart_module["bar-chart"]),
		children: error
	});
	const gridVisibility = isCompact ? "none" : gridVisibilityProp ?? chartOptions.gridVisibility;
	const legendPosition = legend.position ?? "bottom";
	const legendElement = showLegend && !isCompact && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_legend.Legend, {
		orientation: legend.orientation ?? "horizontal",
		position: legendPosition,
		alignment: legend.alignment ?? "center",
		labelStyles: legend.labelStyles,
		itemClassName: legend.itemClassName,
		itemStyles: legend.itemStyles,
		shapeStyles: legend.shapeStyles,
		className: require_bar_chart_module["bar-chart__legend"],
		shape: legend.shape ?? "rect",
		chartId,
		interactive: legendInteractive
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_instance_context.ChartInstanceContext.Provider, {
		value: {
			chartId,
			isSeriesVisible,
			chartWidth: width,
			chartHeight: measuredChartHeight || 0,
			legendItems,
			chartType: "bar"
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_layout.ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren: isCompact ? [] : legendChildren,
			gap,
			className: (0, clsx.default)("bar-chart", require_bar_chart_module["bar-chart"], {
				[require_bar_chart_module["bar-chart--stacked"]]: isStacked,
				[require_bar_chart_module[`bar-chart--animated${horizontal ? "-horizontal" : ""}`]]: animation && !prefersReducedMotion
			}, className),
			style: {
				width,
				height
			},
			"data-chart-id": `bar-chart-${chartId}`,
			trailingContent: nonLegendChildren,
			onContentHeightChange: handleContentHeightChange,
			children: ({ contentHeight }) => {
				const chartHeight = contentHeight > 0 ? contentHeight : height;
				return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					role: "application",
					ref: chartRef,
					"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Bar chart", "jetpack-charts"),
					tabIndex: 0,
					onKeyDown: onChartKeyDown,
					onFocus: onChartFocus,
					onBlur: onChartBlur,
					children: chartHeight > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: require_xy_plot_module["xy-plot"],
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_visx_xychart.XYChart, {
							accessibilityLabel: "",
							theme,
							width,
							height: chartHeight,
							margin: {
								...defaultMargin,
								...compactMargin,
								...margin
							},
							xScale,
							yScale,
							horizontal,
							pointerEventsDataKey: "nearest",
							children: [
								cutoff && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_date_cutoff.DateCutoff, {
									date: cutoff,
									layer: "shade"
								}),
								withTooltips && (withBandHighlight || onBandHighlightChange) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_band_highlight.BandHighlight, {
									visible: withBandHighlight,
									horizontal,
									onChange: onBandHighlightChange
								}),
								!allSeriesHidden && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_tick_decimals.TickDecimals, {
									...tickDecimalsProps,
									children: (valueTicks) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.Grid, {
										columns: gridVisibility.includes("y"),
										rows: false,
										numTicks: chartOptions.axis.x.numTicks,
										tickValues: (horizontal ? valueTicks : void 0) ?? chartOptions.axis.x.tickValues
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.Grid, {
										columns: false,
										rows: gridVisibility.includes("x"),
										numTicks: chartOptions.axis.y.numTicks,
										tickValues: (horizontal ? void 0 : valueTicks) ?? chartOptions.axis.y.tickValues
									})] })
								}),
								withPatterns && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("defs", { children: barColors.map((color, index) => renderPattern(index, color)) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("style", { children: barColors.map((color, index) => createPatternBorderStyle(index, color)) })] }),
								allSeriesHidden ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_svg_empty_state.SvgEmptyState, {
									x: width / 2,
									y: chartHeight / 2,
									width,
									height: chartHeight,
									children: require_get_all_hidden_message.getAllHiddenMessage(legendInteractive && !isCompact, "series")
								}) : null,
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_comparison_bars.ComparisonBars, {
									comparisonEntries,
									primaryKeys,
									groupPadding,
									horizontal,
									xAccessor: chartOptions.accessors.xAccessor,
									yAccessor: chartOptions.accessors.yAccessor,
									getElementStyles,
									resolveFill: resolveComparisonFill,
									getSeriesOpacity
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_bar_layer.BarLayer, {
									chartId,
									barSlots,
									selectedBar,
									primaryEntries,
									primaryKeys,
									getBarBackground,
									getSeriesOpacity: getBarOpacity,
									drawsEmphasis,
									barClassName,
									groupPadding,
									horizontal,
									xAccessor: chartOptions.accessors.xAccessor,
									yAccessor: chartOptions.accessors.yAccessor
								}),
								cutoff && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_date_cutoff.DateCutoff, {
									date: cutoff,
									layer: "line"
								}),
								(withTooltips || onPointerDown || onPointerUp) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_band_tooltip.BandTooltip, {
									keys: barSlots?.keys ?? primaryKeys,
									slots: barBandSlots,
									groupPadding,
									withTooltips,
									onPointerDown,
									onPointerUp,
									onPointerMove: handlePointerMove
								}),
								!allSeriesHidden && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_tick_decimals.TickDecimals, {
									...tickDecimalsProps,
									children: (valueTicks) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [chartOptions.axis.x.display !== false && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.Axis, {
										...chartOptions.axis.x,
										...horizontal && valueTicks ? { tickValues: valueTicks } : {}
									}), chartOptions.axis.y.display !== false && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.Axis, {
										...chartOptions.axis.y,
										...!horizontal && valueTicks ? { tickValues: valueTicks } : {}
									})] })
								}),
								withTooltips && selectedMembers && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_slot_tooltip_members.SlotTooltipMembers, { members: selectedMembers }),
								withTooltips && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_xy_chart_tooltip.XYChartTooltip, {
									tooltipPlacement,
									tooltipAnchorTop,
									style: tooltipStyle,
									detectBounds: true,
									snapTooltipToDatumX: true,
									snapTooltipToDatumY: true,
									renderTooltip: renderTooltip || isStacked && renderStackedTooltip || (isOverlap ? renderOverlapTooltip : renderDefaultTooltip),
									selectedIndex,
									tooltipRef,
									keyboardFocusedClassName: require_bar_chart_module["bar-chart__tooltip--keyboard-focused"],
									mode: "individual"
								})
							]
						})
					})
				});
			}
		})
	});
};
const BarChartWithProvider = (props) => {
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarChartInternal, { ...props });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarChartInternal, { ...props }) });
};
BarChartWithProvider.displayName = "BarChart";
const BarChart = require_create_composition.attachSubComponents(BarChartWithProvider, { Legend: require_legend.Legend });
const BarChartResponsive = require_create_composition.attachSubComponents(require_with_responsive.withResponsive(BarChartWithProvider), { Legend: require_legend.Legend });
exports.BarChartUnresponsive = BarChart;
exports.default = BarChartResponsive;

//# sourceMappingURL=bar-chart.cjs.map