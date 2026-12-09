import { DataContext, GlyphSeries } from "@visx/xychart";
import clsx from "clsx";
import { useCallback, useContext, useMemo } from "react";
import { createGroupScale } from "./band-scale.js";
import { computeSlotRect, getValueScaleBaseline } from "./comparison-bars-geometry.js";
import { jsx } from "react/jsx-runtime";
// src/charts/bar-chart/private/slotted-bar-series.tsx
const SlottedBarSeries = ({ barClassName, opacity, slotKeys, slotKey, thickness, groupPadding, ...props }) => {
	const { xScale, yScale, horizontal } = useContext(DataContext);
	const bandScale = horizontal ? yScale : xScale;
	const valueScale = horizontal ? xScale : yScale;
	const groupScale = useMemo(() => createGroupScale(slotKeys, bandScale?.bandwidth?.() ?? 0, groupPadding), [
		slotKeys,
		bandScale,
		groupPadding
	]);
	const renderGlyph = useCallback(({ datum, x, y, color }) => {
		if (!bandScale?.bandwidth || !valueScale) return null;
		const baseline = getValueScaleBaseline(valueScale);
		const rect = computeSlotRect({
			horizontal: !!horizontal,
			bandPosition: Number(bandScale((horizontal ? props.yAccessor : props.xAccessor)(datum))),
			slotOffset: groupScale(slotKey) ?? 0,
			slotThickness: groupScale.bandwidth(),
			valuePositions: [baseline, horizontal ? x : y],
			widthFactor: thickness
		});
		return /* @__PURE__ */ jsx("rect", {
			...rect,
			className: clsx("visx-bar", barClassName?.(datum)),
			fill: color,
			opacity
		});
	}, [
		bandScale,
		valueScale,
		horizontal,
		groupScale,
		slotKey,
		thickness,
		props.xAccessor,
		props.yAccessor,
		barClassName,
		opacity
	]);
	return /* @__PURE__ */ jsx(GlyphSeries, {
		...props,
		enableEvents: false,
		renderGlyph
	});
};
export { SlottedBarSeries as default };

//# sourceMappingURL=slotted-bar-series.js.map