import { PatternCircles, PatternHexagons, PatternLines, PatternWaves } from "@visx/pattern";
import { Axis, Grid, XYChart } from "@visx/xychart";
import { __, sprintf } from "@wordpress/i18n";
import clsx from "clsx";
import { Fragment, useCallback, useContext, useMemo, useRef, useState } from "react";
import { Legend } from "../../components/legend/legend.js";
import { getComparisonItemLabel } from "../../components/legend/hooks/use-chart-legend-items.js";
import { XYChartTooltip, useKeyboardNavigation } from "../../components/tooltip/xy-chart-tooltip.js";
import { useXYChartTheme } from "../../hooks/use-xychart-theme.js";
import { useChartDataTransform } from "../../hooks/use-chart-data-transform.js";
import { useZeroValueDisplay } from "../../hooks/use-zero-value-display.js";
import { useChartMargin } from "../../hooks/use-chart-margin.js";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion.js";
import { GlobalChartsContext, GlobalChartsProvider } from "../../providers/chart-context/global-charts-provider.js";
import { useChartId } from "../../providers/chart-context/hooks/use-chart-id.js";
import { useChartRegistration } from "../../providers/chart-context/hooks/use-chart-registration.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { useDefaultHiddenSeries } from "../../providers/chart-context/hooks/use-default-hidden-series.js";
import { attachSubComponents } from "../../utils/create-composition.js";
import { warnOnce } from "../../utils/warn-once.js";
import { useChartChildren } from "../private/chart-composition/use-chart-children.js";
import { ChartInstanceContext } from "../private/chart-instance-context/chart-instance-context.js";
import { ChartLayout } from "../private/chart-layout/chart-layout.js";
import { DateCutoff } from "../private/date-cutoff/date-cutoff.js";
import { formatReading, isInvalidReading } from "../private/readings.js";
import { useSeriesEmphasis } from "../private/series-emphasis.js";
import { getAllHiddenMessage } from "../private/svg-empty-state/get-all-hidden-message.js";
import { SvgEmptyState } from "../private/svg-empty-state/svg-empty-state.js";
import { TickDecimals, getTickDecimals, hasOnlyWholeNumbers } from "../private/tick-decimals.js";
import { useCompactWhenShort } from "../private/use-compact-when-short.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import xy_plot_module_default from "../private/xy-plot/xy-plot.module.scss.js";
import bar_chart_module_default from "./bar-chart.module.scss.js";
import "./constants.js";
import { useBarChartOptions } from "./private/use-bar-chart-options.js";
import { BandHighlight } from "./private/band-highlight.js";
import { BandTooltip } from "./private/band-tooltip.js";
import { BarLayer } from "./private/bar-layer.js";
import { ComparisonBars } from "./private/comparison-bars.js";
import { COMPARISON_INNER_GAP, COMPARISON_TICK_GAP_FACTOR, MAX_GROUP_PADDING } from "./private/comparison-constants.js";
import { COMPARISON_SLOT, isComparisonSeries } from "./private/overlap-bars.js";
import { isBarRendered } from "./private/value-domain.js";
import { SlotTooltipMembers } from "./private/slot-tooltip-members.js";
import { useBarStops } from "./private/use-bar-stops.js";
import { getSelectedSlot, membersAt, useBarSlots } from "./private/use-bar-slots.js";
import { isSameCategory } from "./private/category.js";
import { useBarColors } from "./use-bar-colors.js";
import { useBarLegendItems } from "./use-bar-legend-items.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/charts/bar-chart/bar-chart.tsx
const validateData = (data) => {
	if (!data?.length) return __("No data available", "jetpack-charts");
	if (data.some((series) => series.data.some((point) => isInvalidReading(point.value, { allowMissing: true }) || !point.label && (!("date" in point && point.date) || isNaN(point.date.getTime()))))) return __("Invalid data", "jetpack-charts");
	return null;
};
const getPatternId = (chartId, index) => `bar-pattern-${chartId}-${index}`;
const renderTooltipRow = (label, value) => /* @__PURE__ */ jsx("div", {
	className: bar_chart_module_default["bar-chart__tooltip-row"],
	children: sprintf(__("%1$s: %2$s", "jetpack-charts"), label, value)
});
const BarChartInternal = (props) => {
	const { data, ariaLabel, chartId: providedChartId, width, height, className, margin, withTooltips = false, showLegend = false, legend = {}, gridVisibility: gridVisibilityProp, renderTooltip, tooltipPlacement, tooltipAnchorTop, tooltipStyle, barClassName, options = {}, orientation = "vertical", layout = "grouped", withPatterns = false, showZeroValues = false, withBandHighlight = false, onBandHighlightChange, defaultHiddenSeries, emphasizedSeries, cutoffDate, animation, children, gap = "md", compactWhenShort = false, onPointerDown, onPointerUp, onDatumActivate } = props;
	const drawsEmphasis = "emphasizedSeries" in props;
	if (layout === "stacked" && showZeroValues) warnOnce("bar-chart-stacked-zero-values", "BarChart: showZeroValues has no effect in a stacked layout.");
	const valueScaleOptions = orientation === "horizontal" ? options.xScale : options.yScale;
	if (layout === "stacked" && valueScaleOptions?.type && valueScaleOptions.type !== "linear") warnOnce(`bar-chart-stacked-${valueScaleOptions.type}-scale`, `BarChart: a stacked layout draws on a linear value scale, so the ${valueScaleOptions.type} scale is ignored.`);
	if (layout === "stacked" && valueScaleOptions?.zero === false && !valueScaleOptions.domain) warnOnce("bar-chart-stacked-zero", "BarChart: every stack starts at zero, so zero: false has no effect in a stacked layout.");
	if (layout === "stacked" && legend.comparisonSeriesItems) warnOnce("bar-chart-stacked-comparison-series-items", "BarChart: a stacked layout sums its comparisons into one bar, so legend.comparisonSeriesItems is ignored; name that bar with legend.comparisonItem.");
	if (!withTooltips && (withBandHighlight || onBandHighlightChange)) warnOnce("bar-chart-band-highlight-without-tooltips", "BarChart: withBandHighlight and onBandHighlightChange require withTooltips.");
	const legendInteractive = legend.interactive ?? false;
	const legendCollapseGroups = legend.collapseGroups ?? false;
	const legendComparisonItem = legend.comparisonItem ?? false;
	const legendComparisonSeriesItems = legend.comparisonSeriesItems;
	const horizontal = orientation === "horizontal";
	const isOverlap = layout === "overlap";
	const isStacked = layout === "stacked";
	const chartId = useChartId(providedChartId);
	const hiddenSeries = useDefaultHiddenSeries(chartId, defaultHiddenSeries);
	const isSeriesVisible = useCallback((seriesLabel) => !hiddenSeries.has(seriesLabel), [hiddenSeries]);
	const theme = useXYChartTheme(data);
	const dataSorted = useChartDataTransform(data);
	const dataWithVisibleZeros = useZeroValueDisplay(dataSorted, {
		enabled: showZeroValues && !isStacked,
		valueAxisLength: horizontal ? width : height
	});
	const { getElementStyles, theme: providerTheme } = useGlobalChartsContext();
	const getBarColors = useBarColors();
	const barColors = useMemo(() => getBarColors(dataSorted, { layout }), [
		layout,
		getBarColors,
		dataSorted
	]);
	if (providerTheme.barChart?.barStyles?.comparison?.opacity !== void 0) warnOnce("bar-chart-comparison-opacity", "BarChart: theme.barChart.barStyles.comparison.opacity is deprecated. Comparison bars are opaque; leave it unset.");
	const isSeriesRendered = useCallback((series) => isSeriesVisible(series.label), [isSeriesVisible]);
	const hasWholeNumberValues = useMemo(() => hasOnlyWholeNumbers(dataSorted.filter(isSeriesRendered)), [dataSorted, isSeriesRendered]);
	const { isCompact, compactMargin } = useCompactWhenShort(compactWhenShort && !horizontal, height);
	const resolvedOptions = useMemo(() => isCompact ? {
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
	const seriesWithVisibility = useMemo(() => dataWithVisibleZeros.map((series, index) => ({
		series,
		index,
		isVisible: isSeriesRendered(series)
	})), [dataWithVisibleZeros, isSeriesRendered]);
	const primaryEntries = useMemo(() => seriesWithVisibility.filter(({ isVisible, series }) => isVisible && series.options?.type !== "comparison"), [seriesWithVisibility]);
	const barSlots = useBarSlots(layout, seriesWithVisibility);
	const allSeriesHidden = barSlots?.kind === "stacked" ? barSlots.entries.length === 0 : seriesWithVisibility.every(({ isVisible }) => !isVisible);
	const cutoff = horizontal || allSeriesHidden ? void 0 : cutoffDate;
	const hasComparisonTotal = !!barSlots?.slotKeys.includes(COMPARISON_SLOT);
	const legendOptions = useMemo(() => ({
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
	const legendItems = useBarLegendItems(dataSorted, legendOptions);
	const chartOptions = useBarChartOptions(dataWithVisibleZeros, horizontal, resolvedOptions, isSeriesRendered, barSlots?.kind === "stacked" ? barSlots.stack : void 0);
	const valueAxis = horizontal ? chartOptions.axis.x : chartOptions.axis.y;
	const callerValueDomain = horizontal ? options.xScale?.domain : options.yScale?.domain;
	const valueTickDecimals = getTickDecimals(hasWholeNumberValues, chartOptions.valueTickDecimals);
	const tickDecimalsProps = {
		axis: horizontal ? "x" : "y",
		numTicks: valueAxis.numTicks,
		decimals: !valueAxis.tickValues && !callerValueDomain ? valueTickDecimals : void 0
	};
	const defaultMargin = useChartMargin(height, chartOptions, dataSorted, theme, horizontal);
	const chartRef = useRef(null);
	const { legendChildren, nonLegendChildren } = useChartChildren(children, "BarChart");
	const [measuredChartHeight, setMeasuredChartHeight] = useState();
	const handleContentHeightChange = useCallback((contentHeight) => {
		setMeasuredChartHeight(contentHeight > 0 ? contentHeight : height);
	}, [height]);
	const [selectedIndex, setSelectedIndex] = useState(void 0);
	const [isNavigating, setIsNavigating] = useState(false);
	const primaryKeys = useMemo(() => primaryEntries.map(({ series }) => series.label), [primaryEntries]);
	const stops = useBarStops(barSlots, primaryEntries);
	const { barAt, stopOf } = stops;
	const activateSelectedBar = useCallback((stop) => {
		const bar = barAt(stop);
		if (bar) onDatumActivate?.(bar);
	}, [barAt, onDatumActivate]);
	const { tooltipRef, onChartFocus, onChartBlur, onChartKeyDown, onChartPointerMove } = useKeyboardNavigation({
		selectedIndex,
		setSelectedIndex,
		isNavigating,
		setIsNavigating,
		chartRef,
		totalPoints: stops.count,
		onActivate: activateSelectedBar,
		visibleSeriesKey: stops.key
	});
	const handlePointerMove = useCallback(({ key, index }) => {
		const stop = stopOf(key, index);
		if (stop !== void 0) onChartPointerMove(stop);
	}, [stopOf, onChartPointerMove]);
	const comparisonEntries = useMemo(() => {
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
	const comparisonWidthFactor = useMemo(() => {
		if (comparisonEntries.length === 0) return void 0;
		return getElementStyles({
			data: comparisonEntries[0].series,
			index: comparisonEntries[0].index
		}).barStyles?.widthFactor ?? 1.5;
	}, [comparisonEntries, getElementStyles]);
	const groupPadding = useMemo(() => {
		const basePadding = chartOptions.barGroup.padding;
		if (!comparisonWidthFactor || comparisonWidthFactor <= 1) return basePadding;
		const p = 1 - (1 - COMPARISON_INNER_GAP) / comparisonWidthFactor;
		return Math.min(Math.max(p, basePadding), MAX_GROUP_PADDING);
	}, [chartOptions.barGroup.padding, comparisonWidthFactor]);
	const { xScale, yScale } = useMemo(() => {
		if (comparisonEntries.length === 0) return {
			xScale: chartOptions.xScale,
			yScale: chartOptions.yScale
		};
		const tighten = (scale) => ({
			...scale,
			paddingInner: (scale.paddingInner ?? .1) * COMPARISON_TICK_GAP_FACTOR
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
	const getSeriesOpacity = useSeriesEmphasis(data, emphasizedSeries);
	const getBarOpacity = useCallback((label) => {
		if (label !== "a8c-charts-comparison-total") return getSeriesOpacity(label);
		return data.some((series) => series.options?.type === "comparison" && getSeriesOpacity(series.label) === void 0) ? void 0 : getSeriesOpacity(label);
	}, [getSeriesOpacity, data]);
	const getBarBackground = useCallback((index) => (datum) => withPatterns ? `url(#${getPatternId(chartId, index)})` : datum.color ?? barColors[index] ?? "", [
		withPatterns,
		barColors,
		chartId
	]);
	const resolveComparisonFill = useCallback((entry, datum) => withPatterns ? `url(#${getPatternId(chartId, entry.index)})` : datum.color ?? barColors[entry.index] ?? "", [
		withPatterns,
		chartId,
		barColors
	]);
	const renderOverlapTooltip = useCallback(({ tooltipData }) => {
		const nearestDatum = tooltipData?.nearestDatum?.datum;
		if (!nearestDatum) return null;
		const datumByKey = tooltipData?.datumByKey ?? {};
		const categoryLabel = chartOptions.tooltip.labelFormatter(nearestDatum.label || (nearestDatum.date ? nearestDatum.date.getTime() : 0), 0, []);
		return /* @__PURE__ */ jsxs("div", {
			className: bar_chart_module_default["bar-chart__tooltip"],
			children: [/* @__PURE__ */ jsx("div", {
				className: bar_chart_module_default["bar-chart__tooltip-header"],
				children: categoryLabel
			}), dataSorted.flatMap(({ label }) => {
				const datum = datumByKey[label]?.datum;
				return datum ? [/* @__PURE__ */ jsx(Fragment, { children: renderTooltipRow(label, formatReading(datum.value)) }, label)] : [];
			})]
		});
	}, [chartOptions.tooltip, dataSorted]);
	const comparisonTotalLabel = getComparisonItemLabel(legendComparisonItem);
	const renderStackedTooltip = useCallback(({ tooltipData }) => {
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
		const isPrimary = ({ series }) => barSlots.slotOf(series.label) !== COMPARISON_SLOT;
		const rows = barSlots.entries.filter(isPrimary).reverse().flatMap(datumOf);
		const comparisonRows = barSlots.entries.filter((entry) => !isPrimary(entry)).flatMap(datumOf).filter(({ datum }) => isBarRendered(datum));
		const readings = rows.filter(({ datum }) => isBarRendered(datum)).length;
		const [negative, positive] = barSlots.stack.extentAt(nearestDatum);
		return /* @__PURE__ */ jsxs("div", {
			className: bar_chart_module_default["bar-chart__tooltip"],
			children: [
				/* @__PURE__ */ jsx("div", {
					className: bar_chart_module_default["bar-chart__tooltip-header"],
					children: categoryLabel
				}),
				rows.map(({ label, datum }) => /* @__PURE__ */ jsx(Fragment, { children: renderTooltipRow(label, formatReading(datum.value)) }, label)),
				readings > 1 && renderTooltipRow(__("Total", "jetpack-charts"), formatReading(negative + positive)),
				comparisonRows.map(({ label, datum }) => /* @__PURE__ */ jsx(Fragment, { children: renderTooltipRow(comparisonTotalLabel, formatReading(datum.value)) }, label))
			]
		});
	}, [
		chartOptions.tooltip,
		barSlots,
		comparisonTotalLabel
	]);
	const renderDefaultTooltip = useCallback(({ tooltipData }) => {
		const nearestDatum = tooltipData?.nearestDatum?.datum;
		if (!nearestDatum) return null;
		const primaryKey = tooltipData?.nearestDatum?.key;
		const categoryLabel = chartOptions.tooltip.labelFormatter(nearestDatum.label || (nearestDatum.date ? nearestDatum.date.getTime() : 0), 0, []);
		const comparisonEntry = comparisonEntries.find((entry) => entry.primaryKey === primaryKey);
		const comparisonDatum = comparisonEntry?.series.data.find((point) => isSameCategory(point, nearestDatum));
		if (comparisonEntry && comparisonDatum) return /* @__PURE__ */ jsxs("div", {
			className: bar_chart_module_default["bar-chart__tooltip"],
			children: [
				/* @__PURE__ */ jsx("div", {
					className: bar_chart_module_default["bar-chart__tooltip-header"],
					children: categoryLabel
				}),
				renderTooltipRow(primaryKey, formatReading(nearestDatum.value)),
				renderTooltipRow(comparisonEntry.series.label, formatReading(comparisonDatum.value))
			]
		});
		return /* @__PURE__ */ jsxs("div", {
			className: bar_chart_module_default["bar-chart__tooltip"],
			children: [/* @__PURE__ */ jsx("div", {
				className: bar_chart_module_default["bar-chart__tooltip-header"],
				children: primaryKey
			}), renderTooltipRow(categoryLabel, formatReading(nearestDatum.value))]
		});
	}, [chartOptions.tooltip, comparisonEntries]);
	const patternTypes = useMemo(() => {
		const primaries = dataSorted.filter((series) => !isComparisonSeries(series));
		return dataSorted.map((series, index) => {
			if (!isStacked) return index;
			return isComparisonSeries(series) ? primaries.length : primaries.indexOf(series);
		});
	}, [dataSorted, isStacked]);
	const renderPattern = useCallback((index, color) => {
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
			default: return /* @__PURE__ */ jsx(PatternLines, {
				...commonProps,
				width: 5,
				height: 5,
				orientation: ["diagonal"]
			}, id);
			case 1: return /* @__PURE__ */ jsx(PatternCircles, {
				...commonProps,
				width: 6,
				height: 6,
				fill: "white"
			}, id);
			case 2: return /* @__PURE__ */ jsx(PatternWaves, {
				...commonProps,
				width: 4,
				height: 4
			}, id);
			case 3: return /* @__PURE__ */ jsx(PatternHexagons, {
				...commonProps,
				size: 8,
				height: 3
			}, id);
		}
	}, [chartId, patternTypes]);
	const createPatternBorderStyle = useCallback((index, color) => {
		const patternId = getPatternId(chartId, index);
		return `
			.visx-bar[fill="url(#${patternId})"],
			.bar-chart__comparison-bar[fill="url(#${patternId})"] {
				stroke: ${color};
				stroke-width: 1;
				}
			`;
	}, [chartId]);
	const barBandSlots = useMemo(() => barSlots && {
		keys: barSlots.slotKeys,
		slotOf: barSlots.slotOf,
		stack: barSlots.kind === "stacked" ? barSlots.stack : void 0
	}, [barSlots]);
	const selectedSlot = useMemo(() => getSelectedSlot(barSlots, selectedIndex), [barSlots, selectedIndex]);
	const selectedGroup = useMemo(() => {
		const stop = barSlots || selectedIndex === void 0 ? void 0 : barAt(selectedIndex);
		if (!stop) return;
		return membersAt(primaryEntries, stop.datum, stop.key);
	}, [
		barSlots,
		selectedIndex,
		barAt,
		primaryEntries
	]);
	const selectedMembers = selectedSlot?.members ?? selectedGroup;
	const selectedBar = useMemo(() => {
		if (barSlots) return selectedSlot;
		const bar = selectedIndex === void 0 ? void 0 : barAt(selectedIndex);
		return bar && isBarRendered(bar.datum) ? {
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
	const chartMetadata = useMemo(() => ({
		orientation,
		withPatterns
	}), [orientation, withPatterns]);
	useChartRegistration({
		chartId,
		legendItems,
		chartType: "bar",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = usePrefersReducedMotion();
	if (error) return /* @__PURE__ */ jsx("div", {
		className: clsx("bar-chart", bar_chart_module_default["bar-chart"]),
		children: error
	});
	const gridVisibility = isCompact ? "none" : gridVisibilityProp ?? chartOptions.gridVisibility;
	const legendPosition = legend.position ?? "bottom";
	const legendElement = showLegend && !isCompact && /* @__PURE__ */ jsx(Legend, {
		orientation: legend.orientation ?? "horizontal",
		position: legendPosition,
		alignment: legend.alignment ?? "center",
		labelStyles: legend.labelStyles,
		itemClassName: legend.itemClassName,
		itemStyles: legend.itemStyles,
		shapeStyles: legend.shapeStyles,
		className: bar_chart_module_default["bar-chart__legend"],
		shape: legend.shape ?? "rect",
		chartId,
		interactive: legendInteractive
	});
	return /* @__PURE__ */ jsx(ChartInstanceContext.Provider, {
		value: {
			chartId,
			isSeriesVisible,
			chartWidth: width,
			chartHeight: measuredChartHeight || 0,
			legendItems,
			chartType: "bar"
		},
		children: /* @__PURE__ */ jsx(ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren: isCompact ? [] : legendChildren,
			gap,
			className: clsx("bar-chart", bar_chart_module_default["bar-chart"], {
				[bar_chart_module_default["bar-chart--stacked"]]: isStacked,
				[bar_chart_module_default[`bar-chart--animated${horizontal ? "-horizontal" : ""}`]]: animation && !prefersReducedMotion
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
				return /* @__PURE__ */ jsx("div", {
					role: "application",
					ref: chartRef,
					"aria-label": ariaLabel ?? __("Bar chart", "jetpack-charts"),
					tabIndex: 0,
					onKeyDown: onChartKeyDown,
					onFocus: onChartFocus,
					onBlur: onChartBlur,
					children: chartHeight > 0 && /* @__PURE__ */ jsx("div", {
						className: xy_plot_module_default["xy-plot"],
						children: /* @__PURE__ */ jsxs(XYChart, {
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
								cutoff && /* @__PURE__ */ jsx(DateCutoff, {
									date: cutoff,
									layer: "shade"
								}),
								withTooltips && (withBandHighlight || onBandHighlightChange) && /* @__PURE__ */ jsx(BandHighlight, {
									visible: withBandHighlight,
									horizontal,
									onChange: onBandHighlightChange
								}),
								!allSeriesHidden && /* @__PURE__ */ jsx(TickDecimals, {
									...tickDecimalsProps,
									children: (valueTicks) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Grid, {
										columns: gridVisibility.includes("y"),
										rows: false,
										numTicks: chartOptions.axis.x.numTicks,
										tickValues: (horizontal ? valueTicks : void 0) ?? chartOptions.axis.x.tickValues
									}), /* @__PURE__ */ jsx(Grid, {
										columns: false,
										rows: gridVisibility.includes("x"),
										numTicks: chartOptions.axis.y.numTicks,
										tickValues: (horizontal ? void 0 : valueTicks) ?? chartOptions.axis.y.tickValues
									})] })
								}),
								withPatterns && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("defs", { children: barColors.map((color, index) => renderPattern(index, color)) }), /* @__PURE__ */ jsx("style", { children: barColors.map((color, index) => createPatternBorderStyle(index, color)) })] }),
								allSeriesHidden ? /* @__PURE__ */ jsx(SvgEmptyState, {
									x: width / 2,
									y: chartHeight / 2,
									width,
									height: chartHeight,
									children: getAllHiddenMessage(legendInteractive && !isCompact, "series")
								}) : null,
								/* @__PURE__ */ jsx(ComparisonBars, {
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
								/* @__PURE__ */ jsx(BarLayer, {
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
								cutoff && /* @__PURE__ */ jsx(DateCutoff, {
									date: cutoff,
									layer: "line"
								}),
								(withTooltips || onPointerDown || onPointerUp) && /* @__PURE__ */ jsx(BandTooltip, {
									keys: barSlots?.keys ?? primaryKeys,
									slots: barBandSlots,
									groupPadding,
									withTooltips,
									onPointerDown,
									onPointerUp,
									onPointerMove: handlePointerMove
								}),
								!allSeriesHidden && /* @__PURE__ */ jsx(TickDecimals, {
									...tickDecimalsProps,
									children: (valueTicks) => /* @__PURE__ */ jsxs(Fragment$1, { children: [chartOptions.axis.x.display !== false && /* @__PURE__ */ jsx(Axis, {
										...chartOptions.axis.x,
										...horizontal && valueTicks ? { tickValues: valueTicks } : {}
									}), chartOptions.axis.y.display !== false && /* @__PURE__ */ jsx(Axis, {
										...chartOptions.axis.y,
										...!horizontal && valueTicks ? { tickValues: valueTicks } : {}
									})] })
								}),
								withTooltips && selectedMembers && /* @__PURE__ */ jsx(SlotTooltipMembers, { members: selectedMembers }),
								withTooltips && /* @__PURE__ */ jsx(XYChartTooltip, {
									tooltipPlacement,
									tooltipAnchorTop,
									style: tooltipStyle,
									detectBounds: true,
									snapTooltipToDatumX: true,
									snapTooltipToDatumY: true,
									renderTooltip: renderTooltip || isStacked && renderStackedTooltip || (isOverlap ? renderOverlapTooltip : renderDefaultTooltip),
									selectedIndex,
									tooltipRef,
									keyboardFocusedClassName: bar_chart_module_default["bar-chart__tooltip--keyboard-focused"],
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
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(BarChartInternal, { ...props });
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(BarChartInternal, { ...props }) });
};
BarChartWithProvider.displayName = "BarChart";
const BarChart = attachSubComponents(BarChartWithProvider, { Legend });
const BarChartResponsive = attachSubComponents(withResponsive(BarChartWithProvider), { Legend });
export { BarChart as BarChartUnresponsive, BarChartResponsive as default };

//# sourceMappingURL=bar-chart.js.map