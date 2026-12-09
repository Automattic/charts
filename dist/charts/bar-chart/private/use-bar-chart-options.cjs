let _automattic_number_formatters = require("@automattic/number-formatters");
let _wordpress_i18n = require("@wordpress/i18n");
let react = require("react");
const require_use_deep_memo = require("../../../hooks/use-deep-memo.cjs");
const require_use_chart_formatting = require("../../../providers/chart-context/hooks/use-chart-formatting.cjs");
const require_bucket_info = require("../../../utils/bucket-info.cjs");
const require_date_formatting = require("../../../utils/date-formatting.cjs");
const require_time_axis = require("../../private/time-axis.cjs");
const require_stack_layout = require("./stack-layout.cjs");
const require_truncated_tick_component = require("./truncated-tick-component.cjs");
const require_value_domain = require("./value-domain.cjs");
// src/charts/bar-chart/private/use-bar-chart-options.ts
/** Outer padding of the category band scale (space at the chart edges). */
const BASE_BAND_PADDING = .2;
/** Inner padding of the category band scale (the base gap between ticks). */
const BASE_BAND_PADDING_INNER = .1;
/** Ticks each axis carries unless the caller asks for a different count. */
const DEFAULT_NUM_TICKS = 4;
const ALL_RENDERED = () => true;
const TOOLTIP_FORMAT_BY_RESOLUTION = {
	hour: {
		year: "numeric",
		month: "long",
		day: "numeric",
		hour: "numeric"
	},
	day: {
		year: "numeric",
		month: "long",
		day: "numeric"
	},
	month: {
		year: "numeric",
		month: "long"
	},
	year: { year: "numeric" }
};
/**
* Labels one bar's bucket, at the bucket's own granularity — finer than the
* ticks whenever the overall time span coarsens the axis.
*
* @param data           - Date-based series, already parsed and sorted by `useChartDataTransform`.
* @param tickResolution - Caller-declared bucket resolution, when known.
* @param formatting     - Host locale and time zone.
* @return Tooltip label formatter.
*/
const getTooltipFormatter = (data, tickResolution, formatting) => {
	if (tickResolution === "week") {
		const formatDay = require_date_formatting.createDateFormatter(TOOLTIP_FORMAT_BY_RESOLUTION.day, formatting);
		return (timestamp) => (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n.__)("Week of %s", "jetpack-charts"), formatDay(timestamp));
	}
	const format = TOOLTIP_FORMAT_BY_RESOLUTION[require_bucket_info.getBucketResolution(data, tickResolution)] ?? TOOLTIP_FORMAT_BY_RESOLUTION.day;
	return require_date_formatting.createDateFormatter(format, formatting);
};
const identity = (label) => label;
const byBucket = (format) => (bucket) => typeof bucket === "string" ? bucket : format(Number(bucket));
const bucketAccessor = (d) => d?.label || d?.date;
/**
* The buckets the band axis can put a tick on.
*
* Built from the accessor visx is given, over the same series in the same order,
* so that a tick value is a key the scale actually holds; `scaleBand` returns
* `undefined` for one it does not, which parks the tick at the origin. Null
* rather than a partial list when any bucket is labelled instead of dated.
*
* @param data             - Every series handed to the chart.
* @param isSeriesRendered - Whether visx mounts a series, i.e. the legend shows it.
* @return Bucket dates in axis order, or null if the axis cannot be ticked by date.
*/
const getBandDomain = (data, isSeriesRendered) => {
	const registry = {};
	for (const series of data) {
		if (series.options?.type === "comparison" || !isSeriesRendered(series)) continue;
		registry[series.label] = series;
	}
	const byTimestamp = /* @__PURE__ */ new Map();
	for (const key of Object.keys(registry)) for (const point of registry[key].data) {
		const bucket = bucketAccessor(point);
		if (!(bucket instanceof Date)) return null;
		if (!byTimestamp.has(bucket.getTime())) byTimestamp.set(bucket.getTime(), bucket);
	}
	return byTimestamp.size ? [...byTimestamp.values()] : null;
};
/**
* Get the group padding of a scale.
*
* @param scale - The scale to get the group padding of.
* @return The group padding of the scale.
*/
const getGroupPadding = (scale) => {
	return typeof scale.paddingInner === "number" ? scale.paddingInner : 0;
};
/**
* Returns the merged options for the bar chart, including axis and scale configuration based on the orientation.
*
* @param data             - The data to be displayed in the chart.
* @param horizontal       - Whether the chart is horizontal or vertical.
* @param options          - The options for the chart.
* @param isSeriesRendered - Whether visx mounts a series, i.e. the legend shows it.
* @param stack            - The precomputed stack, when series share one bar.
* @return The merged options for the chart.
*/
function useBarChartOptions(data, horizontal, options = {}, isSeriesRendered = ALL_RENDERED, stack) {
	const stableOptions = require_use_deep_memo.useDeepMemo(options);
	const formatting = require_use_chart_formatting.useChartFormatting();
	const isStacked = !!stack;
	const axisConfig = (0, react.useMemo)(() => {
		const { labelOverflow: xLabelOverflow, tickResolution: xTickResolution, tickFormat: xTickFormat, tickDecimals: xTickDecimals, ...xAxisOptions } = stableOptions.axis?.x || {};
		const { labelOverflow: yLabelOverflow, tickResolution: yTickResolution, tickFormat: yTickFormat, tickDecimals: yTickDecimals, ...yAxisOptions } = stableOptions.axis?.y || {};
		const [valueAxisOptions, valueTickDecimals] = horizontal ? [xAxisOptions, xTickDecimals] : [yAxisOptions, yTickDecimals];
		const valueScaleType = isStacked ? "linear" : (horizontal ? stableOptions.xScale : stableOptions.yScale)?.type;
		return {
			xLabelOverflow,
			yLabelOverflow,
			xTickFormat,
			yTickFormat,
			xAxisOptions,
			yAxisOptions,
			tickResolution: horizontal ? yTickResolution : xTickResolution,
			valueTickDecimals: valueAxisOptions.tickValues || valueScaleType === "log" ? void 0 : valueTickDecimals
		};
	}, [
		stableOptions,
		horizontal,
		isStacked
	]);
	const { tickResolution } = axisConfig;
	const defaultOptions = (0, react.useMemo)(() => {
		const bandScale = {
			type: "band",
			padding: BASE_BAND_PADDING,
			paddingInner: BASE_BAND_PADDING_INNER
		};
		const linearScale = {
			type: "linear",
			nice: true,
			zero: false
		};
		const hasLabels = Boolean(data?.[0]?.data?.[0]?.label);
		const timeTickFormatter = hasLabels ? null : require_time_axis.getFormatter(data, tickResolution, formatting);
		const labelFormatter = timeTickFormatter ? byBucket(timeTickFormatter) : identity;
		const tooltipDatumFormatter = hasLabels ? labelFormatter : byBucket(getTooltipFormatter(data, tickResolution, formatting));
		const valueFormatter = _automattic_number_formatters.formatNumberCompact;
		const bandDomain = timeTickFormatter ? getBandDomain(data, isSeriesRendered) : null;
		return {
			timeAxis: bandDomain && timeTickFormatter && {
				domain: bandDomain,
				tickFormatter: timeTickFormatter
			},
			vertical: {
				xTickFormat: labelFormatter,
				yTickFormat: valueFormatter,
				tooltipLabelFormatter: tooltipDatumFormatter,
				xAccessor: bucketAccessor,
				yAccessor: require_value_domain.getBarValue,
				gridVisibility: "x",
				xScale: bandScale,
				yScale: linearScale
			},
			horizontal: {
				xTickFormat: valueFormatter,
				yTickFormat: labelFormatter,
				tooltipLabelFormatter: tooltipDatumFormatter,
				xAccessor: require_value_domain.getBarValue,
				yAccessor: bucketAccessor,
				gridVisibility: "y",
				xScale: linearScale,
				yScale: bandScale
			}
		};
	}, [
		data,
		tickResolution,
		isSeriesRendered,
		formatting
	]);
	return (0, react.useMemo)(() => {
		const { xTickFormat: defaultXTickFormat, yTickFormat: defaultYTickFormat, tooltipLabelFormatter: defaultTooltipLabelFormatter, xAccessor, yAccessor, gridVisibility, xScale: baseXScale, yScale: baseYScale } = defaultOptions[horizontal ? "horizontal" : "vertical"];
		const valueScaleOptions = horizontal ? stableOptions.xScale : stableOptions.yScale;
		const includeZero = data.some((s) => s.options?.type === "comparison") || valueScaleOptions?.zero !== false;
		let domain = null;
		if (!valueScaleOptions?.domain) domain = stack ? require_stack_layout.getStackedValueDomain(stack, axisConfig.valueTickDecimals) : require_value_domain.getValueScaleDomain(data, includeZero, isSeriesRendered, axisConfig.valueTickDecimals);
		const valueScaleOverride = {
			...domain && { domain },
			...stack && { type: "linear" }
		};
		const xScale = {
			...baseXScale,
			...stableOptions.xScale || {},
			...horizontal ? valueScaleOverride : {}
		};
		const yScale = {
			...baseYScale,
			...stableOptions.yScale || {},
			...!horizontal ? valueScaleOverride : {}
		};
		const { xLabelOverflow, yLabelOverflow, xTickFormat, yTickFormat, xAxisOptions, yAxisOptions } = axisConfig;
		const dateAxisTickFormat = horizontal ? yTickFormat : xTickFormat;
		const { timeAxis } = defaultOptions;
		const dateAxisOptions = horizontal ? yAxisOptions : xAxisOptions;
		const bandTickValues = timeAxis && !dateAxisTickFormat ? require_time_axis.getBandTickValues(timeAxis.domain, timeAxis.tickFormatter, dateAxisOptions.numTicks ?? DEFAULT_NUM_TICKS) : null;
		const dateAxisTickValues = bandTickValues ? { tickValues: bandTickValues } : {};
		return {
			gridVisibility,
			xScale,
			yScale,
			accessors: {
				xAccessor,
				yAccessor
			},
			axis: {
				x: {
					orientation: "bottom",
					numTicks: DEFAULT_NUM_TICKS,
					tickFormat: xTickFormat || defaultXTickFormat,
					...horizontal ? {} : dateAxisTickValues,
					...xLabelOverflow === "ellipsis" ? { tickComponent: require_truncated_tick_component.TruncatedXTickComponent } : {},
					...xAxisOptions
				},
				y: {
					orientation: "left",
					numTicks: DEFAULT_NUM_TICKS,
					tickFormat: yTickFormat || defaultYTickFormat,
					...horizontal ? dateAxisTickValues : {},
					...yLabelOverflow === "ellipsis" ? { tickComponent: require_truncated_tick_component.TruncatedYTickComponent } : {},
					...yAxisOptions
				}
			},
			barGroup: { padding: getGroupPadding(horizontal ? yScale : xScale) },
			tooltip: { labelFormatter: dateAxisTickFormat || defaultTooltipLabelFormatter },
			valueTickDecimals: axisConfig.valueTickDecimals
		};
	}, [
		defaultOptions,
		axisConfig,
		stableOptions,
		horizontal,
		data,
		isSeriesRendered,
		stack
	]);
}
exports.BASE_BAND_PADDING = BASE_BAND_PADDING;
exports.BASE_BAND_PADDING_INNER = BASE_BAND_PADDING_INNER;
exports.useBarChartOptions = useBarChartOptions;

//# sourceMappingURL=use-bar-chart-options.cjs.map