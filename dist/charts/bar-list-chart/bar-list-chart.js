import { formatNumberCompact } from "@automattic/number-formatters";
import { Group } from "@visx/group";
import { createScale, scaleBand } from "@visx/scale";
import { Text } from "@visx/text";
import { __ } from "@wordpress/i18n";
import clsx from "clsx";
import { useContext, useMemo } from "react";
import { GlobalChartsContext, GlobalChartsProvider } from "../../providers/chart-context/global-charts-provider.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { isValidHexColor, lightenHexColor } from "../../utils/color-utils.js";
import { BarChartUnresponsive as BarChart } from "../bar-chart/bar-chart.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import { jsx, jsxs } from "react/jsx-runtime";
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
	return /* @__PURE__ */ jsx(Text, {
		...textProps,
		textAnchor: "start",
		x,
		y,
		children: formatter(label)
	});
};
const DefaultValueComponent = ({ textProps, x, y, value, formatter }) => {
	return /* @__PURE__ */ jsx(Text, {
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
		return /* @__PURE__ */ jsxs(Group, { children: [/* @__PURE__ */ jsx(LabelComponent, {
			textProps,
			x: labelPosition,
			y,
			label: formattedValue,
			formatter: labelFormatter
		}), /* @__PURE__ */ jsx(ValueComponent, {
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
	const yScale = createScale({
		type: "band",
		range: [0, height],
		domain: dataKeys,
		...yScaleConfig
	});
	const groupScale = scaleBand({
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
	const { getElementStyles } = useGlobalChartsContext();
	const tintedData = useMemo(() => {
		if (data.length > 1) return data;
		return data.map((series, index) => {
			if (series.options?.stroke) return series;
			const { color } = getElementStyles({
				data: series,
				index
			});
			if (!isValidHexColor(color)) return series;
			return {
				...series,
				options: {
					...series.options,
					stroke: lightenHexColor(color, .6)
				}
			};
		});
	}, [data, getElementStyles]);
	const chartOptions = useMemo(() => {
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
			valueFormatter: options.valueFormatter ?? ((value) => formatNumberCompact(value)),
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
	return /* @__PURE__ */ jsx(BarChart, {
		orientation: "horizontal",
		gridVisibility: "none",
		className: clsx("bar-list-chart", className),
		data: tintedData,
		width,
		height,
		margin,
		options: {
			axis: {
				y: { children: (renderProps) => /* @__PURE__ */ jsx(AxisRenderer, {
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
		ariaLabel: ariaLabel ?? __("Bar list chart", "jetpack-charts"),
		...rest
	});
};
const BarListChart = (props) => {
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(BarListChartInternal, { ...props });
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(BarListChartInternal, { ...props }) });
};
BarListChart.displayName = "BarListChart";
const BarListChartResponsive = withResponsive(BarListChart);
export { BarListChart as BarListChartUnresponsive, BarListChartResponsive as default };

//# sourceMappingURL=bar-list-chart.js.map