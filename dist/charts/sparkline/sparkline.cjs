const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let clsx = require("clsx");
let react = require("react");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_use_global_charts_theme = require("../../providers/chart-context/hooks/use-global-charts-theme.cjs");
const require_line_chart = require("../line-chart/line-chart.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_sparkline_module = require("./sparkline.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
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
const SparklineComponent = (0, react.forwardRef)(({ data, width = DEFAULT_WIDTH, height = DEFAULT_HEIGHT, color, strokeWidth: strokeWidthProp, withGradientFill = true, gradient, className, chartId, margin: marginProp, animation }, ref) => {
	const theme = require_use_global_charts_theme.useGlobalChartsTheme();
	const chartsContext = (0, react.useContext)(require_global_charts_provider.GlobalChartsContext);
	const themeStrokeWidth = theme.sparkline?.strokeWidth ?? 1.5;
	const strokeWidth = strokeWidthProp ?? themeStrokeWidth;
	const seriesData = (0, react.useMemo)(() => {
		if (!data || data.length === 0) return [];
		return transformToSeriesData(data, color, strokeWidth);
	}, [
		data,
		color,
		strokeWidth
	]);
	const finalMargin = (0, react.useMemo)(() => {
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
	const seriesWithGradient = (0, react.useMemo)(() => {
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
	if (!data || data.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		ref,
		className: (0, clsx.default)("sparkline", require_sparkline_module.sparkline, require_sparkline_module["sparkline--empty"], className),
		style: {
			width,
			height
		}
	});
	if (data.length === 1) {
		const cx = width / 2;
		const cy = height / 2;
		const resolvedColor = color || chartsContext?.getElementStyles({ index: 0 }).color || "#000000";
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			ref,
			className: (0, clsx.default)("sparkline", require_sparkline_module.sparkline, require_sparkline_module["sparkline--single-point"], className),
			style: {
				width,
				height
			},
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width,
				height,
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
					cx,
					cy,
					r: strokeWidth * 1.5,
					fill: resolvedColor
				})
			})
		});
	}
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		ref,
		className: (0, clsx.default)("sparkline", require_sparkline_module.sparkline, className),
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_line_chart.LineChartUnresponsive, {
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
const Sparkline = require_with_responsive.withResponsive(SparklineUnresponsive);
exports.SparklineUnresponsive = SparklineUnresponsive;
exports.default = Sparkline;

//# sourceMappingURL=sparkline.cjs.map