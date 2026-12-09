import { DataContext, GlyphSeries } from "@visx/xychart";
import clsx from "clsx";
import { useCallback, useContext, useMemo } from "react";
import { createGroupScale } from "./band-scale.js";
import { getValueScaleBaseline } from "./comparison-bars-geometry.js";
import { jsx } from "react/jsx-runtime";
// src/charts/bar-chart/private/classified-bar-series.tsx
const ClassifiedBarSeries = ({ barClassName, primaryKeys, groupPadding, opacity, ...props }) => {
	const { xScale, yScale, horizontal } = useContext(DataContext);
	const bandScale = horizontal ? yScale : xScale;
	const valueScale = horizontal ? xScale : yScale;
	const groupScale = useMemo(() => createGroupScale(primaryKeys, bandScale?.bandwidth?.() ?? 0, groupPadding), [
		primaryKeys,
		bandScale,
		groupPadding
	]);
	const renderGlyph = useCallback(({ datum, x, y, color, onBlur, onFocus, onPointerMove, onPointerOut, onPointerUp }) => {
		if (!bandScale?.bandwidth || !valueScale) return null;
		const baseline = getValueScaleBaseline(valueScale);
		const position = Number(bandScale((horizontal ? props.yAccessor : props.xAccessor)(datum))) + (groupScale(props.dataKey) ?? 0);
		const value = horizontal ? x : y;
		return /* @__PURE__ */ jsx("rect", {
			className: clsx("visx-bar", barClassName(datum)),
			tabIndex: onFocus || onBlur ? 0 : void 0,
			onBlur,
			onFocus,
			onPointerMove,
			onPointerOut,
			onPointerUp,
			x: horizontal ? baseline + Math.min(0, value - baseline) : position,
			y: horizontal ? position : baseline + Math.min(0, value - baseline),
			width: horizontal ? Math.abs(value - baseline) : groupScale.bandwidth(),
			height: horizontal ? groupScale.bandwidth() : Math.abs(value - baseline),
			fill: color,
			opacity
		});
	}, [
		bandScale,
		valueScale,
		horizontal,
		groupScale,
		props.dataKey,
		props.xAccessor,
		props.yAccessor,
		barClassName,
		opacity
	]);
	return /* @__PURE__ */ jsx(GlyphSeries, {
		...props,
		renderGlyph
	});
};
export { ClassifiedBarSeries as default };

//# sourceMappingURL=classified-bar-series.js.map