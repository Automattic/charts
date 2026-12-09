import { DataContext } from "@visx/xychart";
import { useCallback, useEffect, useState } from "react";
import { useChartInstanceContext } from "../../private/chart-instance-context/use-chart-instance-context.js";
import line_chart_module_default from "../line-chart.module.scss.js";
import { jsx } from "react/jsx-runtime";
// src/charts/line-chart/private/line-chart-annotations-overlay.tsx
const LineChartAnnotationsOverlay = ({ children }) => {
	const { chartRef, chartWidth, chartHeight } = useChartInstanceContext();
	const [scales, setScales] = useState(null);
	const [scalesStable, setScalesStable] = useState(false);
	const createScaleSignature = useCallback((scaleData) => {
		const xDomain = scaleData.xScale.domain();
		const yDomain = scaleData.yScale.domain();
		const xRange = scaleData.xScale.range();
		const yRange = scaleData.yScale.range();
		return `${xDomain.join(",")}-${yDomain.join(",")}-${xRange.join(",")}-${yRange.join(",")}`;
	}, []);
	const getScalesData = useCallback(() => {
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
	useEffect(() => {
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
	return /* @__PURE__ */ jsx(DataContext.Provider, {
		value: dataContextValue,
		children: /* @__PURE__ */ jsx("svg", {
			width: chartWidth,
			height: chartHeight,
			className: line_chart_module_default["line-chart__annotations-overlay"],
			children
		})
	});
};
export { LineChartAnnotationsOverlay as default };

//# sourceMappingURL=line-chart-annotations-overlay.js.map