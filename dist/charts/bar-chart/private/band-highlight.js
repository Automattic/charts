import { DataContext, TooltipContext } from "@visx/xychart";
import { useContext, useEffect, useMemo, useRef } from "react";
import { useDeepMemo } from "../../../hooks/use-deep-memo.js";
import { CATALOG_POINTERS } from "../../../providers/chart-context/private/catalog-pointers.js";
import { jsx } from "react/jsx-runtime";
// src/charts/bar-chart/private/band-highlight.tsx
/**
* Render and report the active band using the chart’s registered scales.
* @param root0            - Highlight options.
* @param root0.visible    - Whether to paint the band.
* @param root0.horizontal - Whether categories run vertically.
* @param root0.onChange   - Receives selected band geometry.
* @return The optional band highlight.
*/
function BandHighlight({ visible, horizontal, onChange }) {
	const { xScale, yScale, dataRegistry, margin, innerWidth, innerHeight } = useContext(DataContext);
	const { tooltipOpen, tooltipData } = useContext(TooltipContext);
	const nearest = tooltipData?.nearestDatum;
	const selection = useMemo(() => {
		if (!tooltipOpen || !nearest) return null;
		const scale = horizontal ? yScale : xScale;
		const entry = dataRegistry?.get(nearest.key);
		const accessor = horizontal ? entry?.yAccessor : entry?.xAccessor;
		if (!scale?.bandwidth || !accessor) return null;
		const position = scale(accessor(nearest.datum));
		if (position === void 0 || !Number.isFinite(position)) return null;
		return {
			datum: nearest.datum,
			key: nearest.key,
			index: nearest.index,
			x: horizontal ? margin?.left ?? 0 : position,
			y: horizontal ? position : margin?.top ?? 0,
			width: horizontal ? innerWidth : scale.bandwidth(),
			height: horizontal ? scale.bandwidth() : innerHeight
		};
	}, [
		tooltipOpen,
		nearest,
		horizontal,
		xScale,
		yScale,
		dataRegistry,
		margin,
		innerWidth,
		innerHeight
	]);
	const stableSelection = useDeepMemo(selection);
	const onChangeRef = useRef(onChange);
	onChangeRef.current = onChange;
	useEffect(() => {
		onChangeRef.current?.(stableSelection);
	}, [stableSelection]);
	useEffect(() => () => onChangeRef.current?.(null), []);
	if (!visible || !selection) return null;
	const { x, y, width, height } = selection;
	return /* @__PURE__ */ jsx("rect", {
		x,
		y,
		width,
		height,
		pointerEvents: "none",
		fill: CATALOG_POINTERS.surfaceSecondary
	});
}
export { BandHighlight };

//# sourceMappingURL=band-highlight.js.map