import { DataContext, TooltipContext } from "@visx/xychart";
import { useContext, useImperativeHandle } from "react";
import { jsx } from "react/jsx-runtime";
// src/charts/area-chart/private/overlays.tsx
const AreaChartScalesRef = ({ chartRef, width, height, margin }) => {
	const context = useContext(DataContext);
	useImperativeHandle(chartRef, () => ({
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
const HoverGlyphs = ({ visibleSeries, stacked, stackOffset, getElementStyles, strokeColor }) => {
	const dataContext = useContext(DataContext);
	const tooltipContext = useContext(TooltipContext);
	const xScale = dataContext?.xScale;
	const yScale = dataContext?.yScale;
	const tooltipOpen = tooltipContext?.tooltipOpen;
	const nearestDatum = tooltipContext?.tooltipData?.nearestDatum?.datum;
	if (!tooltipOpen || !xScale || !yScale || !nearestDatum || !nearestDatum.date || stacked && stackOffset !== "none") return null;
	const xPx = Number(xScale(nearestDatum.date));
	if (!Number.isFinite(xPx)) return null;
	const hoveredTime = nearestDatum.date.getTime();
	let cumulative = 0;
	const circles = [];
	for (const { series, index } of visibleSeries) {
		const datum = series.data.find((d) => d.date?.getTime() === hoveredTime);
		const value = datum?.value ?? 0;
		if (stacked) cumulative += value;
		if (!datum || datum.value == null) continue;
		const yPx = Number(yScale(stacked ? cumulative : value));
		if (!Number.isFinite(yPx)) continue;
		const { color } = getElementStyles({
			data: series,
			index
		});
		circles.push(/* @__PURE__ */ jsx("circle", {
			cx: xPx,
			cy: yPx,
			r: 4,
			fill: color,
			stroke: strokeColor,
			strokeWidth: 1.5,
			paintOrder: "fill"
		}, series.label || index));
	}
	if (circles.length === 0) return null;
	return /* @__PURE__ */ jsx("g", {
		pointerEvents: "none",
		className: "area-chart__hover-glyphs",
		children: circles
	});
};
export { AreaChartScalesRef, HoverGlyphs };

//# sourceMappingURL=overlays.js.map