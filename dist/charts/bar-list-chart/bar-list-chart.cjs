const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _automattic_number_formatters = require("@automattic/number-formatters");
let _visx_group = require("@visx/group");
let _visx_scale = require("@visx/scale");
let _visx_text = require("@visx/text");
let _wordpress_i18n = require("@wordpress/i18n");
let clsx = require("clsx");
let react = require("react");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_color_utils = require("../../utils/color-utils.cjs");
const require_bar_chart = require("../bar-chart/bar-chart.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/bar-list-chart/bar-list-chart.tsx
/**
* Get the bandwidth of a scale
* @param scale - The scale to get the bandwidth of
* @return The bandwidth of the scale
*/
const getScaleBandwidth = (scale) => {
	const s = scale;
	return s && "bandwidth" in s ? s?.bandwidth() ?? 0 : 0;
};
const DefaultLabelComponent = ({ textProps, x, y, label, formatter }) => {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_text.Text, {
		...textProps,
		textAnchor: "start",
		x,
		y,
		children: formatter(label)
	});
};
const DefaultValueComponent = ({ textProps, x, y, value, formatter }) => {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_text.Text, {
		...textProps,
		textAnchor: "end",
		x,
		y,
		fontWeight: 500,
		children: formatter(value)
	});
};
const AxisRenderer = ({ ticks, tickLabelProps, yOffset, labelPosition, valuePosition, data, labelFormatter, valueFormatter, LabelComponent = DefaultLabelComponent, ValueComponent = DefaultValueComponent }) => {
	if (ticks.length === 0) return null;
	const allTickLabelProps = ticks.map(({ value, index }) => typeof tickLabelProps === "function" ? tickLabelProps(value, index, ticks) : {});
	return ticks.map(({ from, formattedValue }, index) => {
		const textProps = allTickLabelProps[index] ?? {};
		delete textProps.textAnchor;
		delete textProps.dx;
		const sum = data.reduce((acc, { data: seriesData }) => acc + (seriesData[index]?.value ?? 0), 0);
		const y = from.y + yOffset;
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_visx_group.Group, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LabelComponent, {
			textProps,
			x: labelPosition,
			y,
			label: formattedValue,
			formatter: labelFormatter
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ValueComponent, {
			textProps,
			x: valuePosition,
			y,
			value: sum,
			formatter: valueFormatter,
			data,
			index
		})] }, index);
	});
};
/**
* Calculate the default y offset for the bar list chart.
* @param data          - The data to calculate the default y offset for.
* @param yScaleConfig  - The y scale configuration.
* @param height        - The height of the chart.
* @param isMultiSeries - Whether the chart is a multi series chart.
* @return The default y offset.
*/
const getDefaultYOffset = (data, yScaleConfig, height, isMultiSeries) => {
	if (!isMultiSeries) return 0;
	const dataKeys = data.map(({ label }) => label);
	const yScale = (0, _visx_scale.createScale)({
		type: "band",
		range: [0, height],
		domain: dataKeys,
		...yScaleConfig
	});
	const groupScale = (0, _visx_scale.scaleBand)({
		domain: dataKeys,
		range: [0, getScaleBandwidth(yScale)],
		padding: yScaleConfig.paddingInner
	});
	return -(getScaleBandwidth(groupScale) + 6);
};
const BarListChartInternal = ({ data, width, height, options = {}, margin = {
	left: 0,
	right: 20,
	bottom: 0,
	top: 0
}, className, ariaLabel, ...rest }) => {
	const { getElementStyles } = require_use_global_charts_context.useGlobalChartsContext();
	const tintedData = (0, react.useMemo)(() => {
		if (data.length > 1) return data;
		return data.map((series, index) => {
			if (series.options?.stroke) return series;
			const { color } = getElementStyles({
				data: series,
				index
			});
			if (!require_color_utils.isValidHexColor(color)) return series;
			return {
				...series,
				options: {
					...series.options,
					stroke: require_color_utils.lightenHexColor(color, .6)
				}
			};
		});
	}, [data, getElementStyles]);
	const chartOptions = (0, react.useMemo)(() => {
		const isMultiSeries = data.length > 1;
		const defaultYScale = {
			paddingInner: isMultiSeries ? .3 : .1,
			padding: isMultiSeries ? .3 : .1
		};
		const defaultXScale = { zero: true };
		const yScale = {
			...defaultYScale,
			...options.yScale ?? {}
		};
		return {
			yScale,
			xScale: {
				...defaultXScale,
				...options.xScale ?? {}
			},
			labelPosition: options.labelPosition ?? (isMultiSeries ? 0 : 10),
			valueFormatter: options.valueFormatter ?? ((value) => (0, _automattic_number_formatters.formatNumberCompact)(value)),
			labelFormatter: options.labelFormatter ?? ((value) => String(value)),
			valuePosition: options.valuePosition ?? width,
			yOffset: options.yOffset ?? getDefaultYOffset(data, yScale, height, isMultiSeries)
		};
	}, [
		options,
		width,
		data,
		height
	]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_bar_chart.BarChartUnresponsive, {
		orientation: "horizontal",
		gridVisibility: "none",
		className: (0, clsx.default)("bar-list-chart", className),
		data: tintedData,
		width,
		height,
		margin,
		options: {
			axis: {
				y: { children: (renderProps) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(AxisRenderer, {
					...renderProps,
					data,
					yOffset: chartOptions.yOffset,
					labelPosition: chartOptions.labelPosition,
					valuePosition: chartOptions.valuePosition,
					labelFormatter: chartOptions.labelFormatter,
					valueFormatter: chartOptions.valueFormatter,
					LabelComponent: options.labelComponent,
					ValueComponent: options.valueComponent
				}) },
				x: { children: () => null }
			},
			xScale: chartOptions.xScale,
			yScale: chartOptions.yScale
		},
		ariaLabel: ariaLabel ?? (0, _wordpress_i18n.__)("Bar list chart", "jetpack-charts"),
		...rest
	});
};
const BarListChart = (props) => {
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarListChartInternal, { ...props });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarListChartInternal, { ...props }) });
};
BarListChart.displayName = "BarListChart";
const BarListChartResponsive = require_with_responsive.withResponsive(BarListChart);
exports.BarListChartUnresponsive = BarListChart;
exports.default = BarListChartResponsive;

//# sourceMappingURL=bar-list-chart.cjs.map