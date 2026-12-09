import { DataContext } from "@visx/xychart";
import { useContext } from "react";
import { createGroupScale } from "./band-scale.js";
import { computeSlotRect, getValueScaleBaseline } from "./comparison-bars-geometry.js";
import "./comparison-constants.js";
import { jsx } from "react/jsx-runtime";
// src/charts/bar-chart/private/comparison-bars.tsx
const ComparisonBars = ({ comparisonEntries, primaryKeys, groupPadding, horizontal, xAccessor, yAccessor, getElementStyles, resolveFill, getSeriesOpacity }) => {
	const context = useContext(DataContext);
	const xScale = context?.xScale;
	const yScale = context?.yScale;
	if (!xScale || !yScale || primaryKeys.length === 0) return null;
	const bandScale = horizontal ? yScale : xScale;
	const valueScale = horizontal ? xScale : yScale;
	const bandwidth = bandScale.bandwidth ? bandScale.bandwidth() : 0;
	if (!bandwidth) return null;
	const groupScale = createGroupScale(primaryKeys, bandwidth, groupPadding);
	const slotThickness = groupScale.bandwidth();
	const baseline = getValueScaleBaseline(valueScale);
	const bandAccessor = horizontal ? yAccessor : xAccessor;
	const valueAccessor = horizontal ? xAccessor : yAccessor;
	const rects = [];
	comparisonEntries.forEach((entry) => {
		const { series, index, primaryKey } = entry;
		const slotOffset = groupScale(primaryKey);
		if (slotOffset == null || !Number.isFinite(slotOffset)) return;
		const { barStyles } = getElementStyles({
			data: series,
			index
		});
		const widthFactor = barStyles?.widthFactor ?? 1.5;
		const opacity = getSeriesOpacity?.(primaryKey) ?? barStyles?.opacity;
		series.data.forEach((datum, i) => {
			const bandPosition = Number(bandScale(bandAccessor(datum)));
			const valuePosition = Number(valueScale(Number(valueAccessor(datum))));
			if (!Number.isFinite(bandPosition) || !Number.isFinite(valuePosition)) {
				if (process.env.NODE_ENV !== "production" && !Number.isFinite(bandPosition)) console.warn(`[Charts] ComparisonBars: datum key "${String(bandAccessor(datum))}" did not match any primary category. Shadow will not be rendered. Ensure comparison series data uses the same label/date keys as the primary series.`);
				return;
			}
			const rect = computeSlotRect({
				horizontal,
				bandPosition,
				slotOffset,
				slotThickness,
				valuePositions: [baseline, valuePosition],
				widthFactor
			});
			rects.push(/* @__PURE__ */ jsx("rect", {
				className: "bar-chart__comparison-bar",
				x: rect.x,
				y: rect.y,
				width: rect.width,
				height: rect.height,
				fill: resolveFill(entry, datum),
				opacity
			}, `${index}-${i}`));
		});
	});
	if (rects.length === 0) return null;
	return /* @__PURE__ */ jsx("g", {
		className: "bar-chart__comparison-bars",
		pointerEvents: "none",
		"aria-hidden": "true",
		children: rects
	});
};
export { ComparisonBars };

//# sourceMappingURL=comparison-bars.js.map