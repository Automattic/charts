const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _visx_xychart = require("@visx/xychart");
let clsx = require("clsx");
let react = require("react");
const require_band_scale = require("./band-scale.cjs");
const require_comparison_bars_geometry = require("./comparison-bars-geometry.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/bar-chart/private/stacked-bar-series.tsx
/**
* The side a segment rounds when it ends its drawn stack, or `both` for a comparison total that spans zero.
*
* @param stack      - The stack layout.
* @param key        - The series the segment is drawn for.
* @param segment    - The segment.
* @param category   - A datum at the segment's category.
* @param horizontal - Whether the bars run horizontally.
* @param clamp      - Holds a value inside the value domain, where the bars are cut off.
* @return The side to round, or undefined for a segment inside its stack or drawn with no length.
*/
function getStackEnd(stack, key, segment, category, horizontal, clamp) {
	const [start, end] = [segment.start, segment.end].map(clamp);
	if (start === end) return;
	const extent = stack.extentAt(category, key).map(clamp);
	if (segment.start < 0 && segment.end > 0 && start === extent[0] && end === extent[1]) return "both";
	if (segment.end > 0 && end === extent[1]) return horizontal ? "right" : "top";
	if (segment.end < 0 && end === extent[0]) return horizontal ? "left" : "bottom";
}
const StackedBarSeries = ({ barClassName, opacity, slotKeys, slotKey, groupPadding, stack, ...props }) => {
	const { xScale, yScale, horizontal } = (0, react.useContext)(_visx_xychart.DataContext);
	const bandScale = horizontal ? yScale : xScale;
	const valueScale = horizontal ? xScale : yScale;
	const groupScale = (0, react.useMemo)(() => require_band_scale.createGroupScale(slotKeys, bandScale?.bandwidth?.() ?? 0, groupPadding), [
		slotKeys,
		bandScale,
		groupPadding
	]);
	const { dataKey, xAccessor, yAccessor } = props;
	const [domainStart, domainEnd] = (horizontal ? xScale : yScale)?.domain() ?? [-1e400, 1e400];
	const domainMin = Math.min(Number(domainStart), Number(domainEnd));
	const domainMax = Math.max(Number(domainStart), Number(domainEnd));
	const clamp = (0, react.useCallback)((value) => Math.min(domainMax, Math.max(domainMin, value)), [domainMin, domainMax]);
	const stackEnd = (0, react.useCallback)((datum) => {
		const [low, high] = stack.extentAt(datum, dataKey);
		return clamp(high > 0 ? high : low);
	}, [
		stack,
		dataKey,
		clamp
	]);
	const renderGlyph = (0, react.useCallback)(({ datum, color }) => {
		const segment = stack.segmentOf(dataKey, datum);
		if (!segment || !bandScale?.bandwidth || !valueScale) return null;
		const rect = require_comparison_bars_geometry.computeSlotRect({
			horizontal: !!horizontal,
			bandPosition: Number(bandScale((horizontal ? yAccessor : xAccessor)(datum))),
			slotOffset: groupScale(slotKey) ?? 0,
			slotThickness: groupScale.bandwidth(),
			valuePositions: [segment.start, segment.end].map((value) => require_comparison_bars_geometry.getValueScalePosition(valueScale, value)),
			widthFactor: 1
		});
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
			...rect,
			"data-stack-end": getStackEnd(stack, dataKey, segment, datum, !!horizontal, clamp),
			className: (0, clsx.default)("visx-bar", barClassName?.(datum)),
			fill: color,
			opacity
		});
	}, [
		stack,
		clamp,
		dataKey,
		bandScale,
		valueScale,
		horizontal,
		groupScale,
		slotKey,
		xAccessor,
		yAccessor,
		barClassName,
		opacity
	]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.GlyphSeries, {
		...props,
		xAccessor: horizontal ? stackEnd : xAccessor,
		yAccessor: horizontal ? yAccessor : stackEnd,
		enableEvents: false,
		renderGlyph
	});
};
module.exports = StackedBarSeries;

//# sourceMappingURL=stacked-bar-series.cjs.map