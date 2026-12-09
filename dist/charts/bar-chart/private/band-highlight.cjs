let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_use_deep_memo = require("../../../hooks/use-deep-memo.cjs");
const require_catalog_pointers = require("../../../providers/chart-context/private/catalog-pointers.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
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
	const { xScale, yScale, dataRegistry, margin, innerWidth, innerHeight } = (0, react.useContext)(_visx_xychart.DataContext);
	const { tooltipOpen, tooltipData } = (0, react.useContext)(_visx_xychart.TooltipContext);
	const nearest = tooltipData?.nearestDatum;
	const selection = (0, react.useMemo)(() => {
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
	const stableSelection = require_use_deep_memo.useDeepMemo(selection);
	const onChangeRef = (0, react.useRef)(onChange);
	onChangeRef.current = onChange;
	(0, react.useEffect)(() => {
		onChangeRef.current?.(stableSelection);
	}, [stableSelection]);
	(0, react.useEffect)(() => () => onChangeRef.current?.(null), []);
	if (!visible || !selection) return null;
	const { x, y, width, height } = selection;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
		x,
		y,
		width,
		height,
		pointerEvents: "none",
		fill: require_catalog_pointers.CATALOG_POINTERS.surfaceSecondary
	});
}
exports.BandHighlight = BandHighlight;

//# sourceMappingURL=band-highlight.cjs.map