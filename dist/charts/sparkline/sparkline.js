import clsx from "clsx";
import { forwardRef, useContext, useMemo } from "react";
import { GlobalChartsContext } from "../../providers/chart-context/global-charts-provider.js";
import { useGlobalChartsTheme } from "../../providers/chart-context/hooks/use-global-charts-theme.js";
import { LineChartUnresponsive as LineChart } from "../line-chart/line-chart.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import sparkline_module_default from "./sparkline.module.scss.js";
import { jsx } from "react/jsx-runtime";
// src/charts/sparkline/sparkline.tsx
const DEFAULT_WIDTH = 100;
const DEFAULT_HEIGHT = 40;
/**
* Transforms a simple number array into SeriesData format for LineChart.
* Uses index-based dates to create a linear x-axis.
*
* @param data        - Array of numeric values to plot
* @param color       - Optional color for the line stroke
* @param strokeWidth - Optional stroke width for the line
* @return SeriesData array suitable for LineChart
*/
const transformToSeriesData = (data, color, strokeWidth) => {
	const baseDate = new Date(2e3, 0, 1);
	return [{
		label: "sparkline",
		data: data.map((value, index) => ({
			date: new Date(baseDate.getTime() + index * 864e5),
			value
		})),
		options: {
			stroke: color,
			seriesLineStyle: strokeWidth ? { strokeWidth } : void 0
		}
	}];
};
const SparklineComponent = forwardRef(({ data, width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT, color, strokeWidth: strokeWidthProp, withGradientFill = true, gradient, className, chartId, margin: marginProp, animation }, ref) => {
	const theme = useGlobalChartsTheme();
	const chartsContext = useContext(GlobalChartsContext);
	const themeStrokeWidth = theme.sparkline?.strokeWidth ?? 1.5;
	const strokeWidth = strokeWidthProp ?? themeStrokeWidth;
	const seriesData = useMemo(() => {
		if (!data || data.length === 0) return [];
		return transformToSeriesData(data, color, strokeWidth);
	}, [
		data,
		color,
		strokeWidth
	]);
	const finalMargin = useMemo(() => {
		const themeMargin = theme.sparkline?.margin ?? {
			top: 2,
			right: 2,
			bottom: 2,
			left: 2
		};
		const margin = marginProp ?? themeMargin;
		return {
			...themeMargin,
			...margin
		};
	}, [marginProp, theme.sparkline?.margin]);
	const seriesWithGradient = useMemo(() => {
		if (!gradient || seriesData.length === 0) return seriesData;
		return seriesData.map((series) => ({
			...series,
			options: {
				...series.options,
				gradient: {
					from: gradient.from || color || "#000000",
					to: gradient.to || "#ffffff",
					fromOpacity: gradient.fromOpacity ?? .5,
					toOpacity: gradient.toOpacity ?? 0
				}
			}
		}));
	}, [
		seriesData,
		gradient,
		color
	]);
	if (!data || data.length === 0) return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("sparkline", sparkline_module_default.sparkline, sparkline_module_default["sparkline--empty"], className),
		style: {
			width,
			height
		}
	});
	if (data.length === 1) {
		const cx = width / 2;
		const cy = height / 2;
		const resolvedColor = color || chartsContext?.getElementStyles({ index: 0 }).color || "#000000";
		return /* @__PURE__ */ jsx("div", {
			ref,
			className: clsx("sparkline", sparkline_module_default.sparkline, sparkline_module_default["sparkline--single-point"], className),
			style: {
				width,
				height
			},
			children: /* @__PURE__ */ jsx("svg", {
				width,
				height,
				"aria-hidden": "true",
				children: /* @__PURE__ */ jsx("circle", {
					cx,
					cy,
					r: strokeWidth * 1.5,
					fill: resolvedColor
				})
			})
		});
	}
	return /* @__PURE__ */ jsx("div", {
		ref,
		className: clsx("sparkline", sparkline_module_default.sparkline, className),
		children: /* @__PURE__ */ jsx(LineChart, {
			data: seriesWithGradient,
			width,
			height,
			margin: finalMargin,
			chartId,
			withGradientFill,
			withTooltips: false,
			showLegend: false,
			gridVisibility: "none",
			options: { axis: {
				x: { display: false },
				y: { display: false }
			} },
			curveType: "monotone",
			animation
		})
	});
});
SparklineComponent.displayName = "SparklineComponent";
/**
* Sparkline - A minimal line chart for inline data visualization.
*
* Sparklines are compact charts designed to be embedded inline with text or
* displayed in small spaces like table cells or dashboards. They show trends
* without axes, labels, or other chart chrome.
*
* This component is built on top of LineChart with preconfigured settings
* for minimal display (no axes, grid, tooltips, or legend).
*/
const SparklineUnresponsive = SparklineComponent;
SparklineUnresponsive.displayName = "SparklineUnresponsive";
/**
* Responsive Sparkline chart component
*/
const Sparkline = withResponsive(SparklineUnresponsive);
export { SparklineUnresponsive, Sparkline as default };

//# sourceMappingURL=sparkline.js.map