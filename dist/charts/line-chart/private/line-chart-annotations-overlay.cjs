let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_use_chart_instance_context = require("../../private/chart-instance-context/use-chart-instance-context.cjs");
const require_line_chart_module = require("../line-chart.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/line-chart/private/line-chart-annotations-overlay.tsx
const LineChartAnnotationsOverlay = ({ children }) => {
	const { chartRef, chartWidth, chartHeight } = require_use_chart_instance_context.useChartInstanceContext();
	const [scales, setScales] = (0, react.useState)(null);
	const [scalesStable, setScalesStable] = (0, react.useState)(false);
	const createScaleSignature = (0, react.useCallback)((scaleData) => {
		const xDomain = scaleData.xScale.domain();
		const yDomain = scaleData.yScale.domain();
		const xRange = scaleData.xScale.range();
		const yRange = scaleData.yScale.range();
		return `${xDomain.join(",")}-${yDomain.join(",")}-${xRange.join(",")}-${yRange.join(",")}`;
	}, []);
	const getScalesData = (0, react.useCallback)(() => {
		if (chartRef?.current) {
			const scaleData = chartRef.current.getScales();
			if (scaleData) {
				const scaleInfo = {
					xScale: scaleData.xScale,
					yScale: scaleData.yScale
				};
				return {
					scales: scaleInfo,
					signature: createScaleSignature(scaleInfo)
				};
			}
		}
		return null;
	}, [chartRef, createScaleSignature]);
	(0, react.useEffect)(() => {
		let timeoutId = null;
		let lastSignature = null;
		let retryCount = 0;
		const maxRetries = 20;
		const checkInterval = 50;
		setScalesStable(false);
		const monitorScales = () => {
			const currentScaleData = getScalesData();
			if (currentScaleData) {
				if (lastSignature && currentScaleData.signature === lastSignature) {
					setScalesStable(true);
					return;
				}
				setScales(currentScaleData.scales);
				lastSignature = currentScaleData.signature;
			}
			if (retryCount < maxRetries) {
				retryCount++;
				timeoutId = setTimeout(monitorScales, checkInterval);
			}
		};
		monitorScales();
		return () => {
			if (timeoutId) clearTimeout(timeoutId);
		};
	}, [
		getScalesData,
		chartWidth,
		chartHeight
	]);
	if (!chartRef || !children || !chartWidth || !chartHeight) return null;
	if (!scales || !scalesStable) return null;
	const dataContextValue = {
		xScale: scales.xScale,
		yScale: scales.yScale,
		margin: {
			top: 0,
			right: 0,
			bottom: 0,
			left: 0
		},
		width: chartWidth,
		height: chartHeight
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.DataContext.Provider, {
		value: dataContextValue,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
			width: chartWidth,
			height: chartHeight,
			className: require_line_chart_module["line-chart__annotations-overlay"],
			children
		})
	});
};
module.exports = LineChartAnnotationsOverlay;

//# sourceMappingURL=line-chart-annotations-overlay.cjs.map