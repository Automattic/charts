const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _visx_xychart = require("@visx/xychart");
let clsx = require("clsx");
let react = require("react");
const require_band_scale = require("./band-scale.cjs");
const require_comparison_bars_geometry = require("./comparison-bars-geometry.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/bar-chart/private/slotted-bar-series.tsx
const SlottedBarSeries = ({ barClassName, opacity, slotKeys, slotKey, thickness, groupPadding, ...props }) => {
	const { xScale, yScale, horizontal } = (0, react.useContext)(_visx_xychart.DataContext);
	const bandScale = horizontal ? yScale : xScale;
	const valueScale = horizontal ? xScale : yScale;
	const groupScale = (0, react.useMemo)(() => require_band_scale.createGroupScale(slotKeys, bandScale?.bandwidth?.() ?? 0, groupPadding), [
		slotKeys,
		bandScale,
		groupPadding
	]);
	const renderGlyph = (0, react.useCallback)(({ datum, x, y, color }) => {
		if (!bandScale?.bandwidth || !valueScale) return null;
		const baseline = require_comparison_bars_geometry.getValueScaleBaseline(valueScale);
		const rect = require_comparison_bars_geometry.computeSlotRect({
			horizontal: !!horizontal,
			bandPosition: Number(bandScale((horizontal ? props.yAccessor : props.xAccessor)(datum))),
			slotOffset: groupScale(slotKey) ?? 0,
			slotThickness: groupScale.bandwidth(),
			valuePositions: [baseline, horizontal ? x : y],
			widthFactor: thickness
		});
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
			...rect,
			className: (0, clsx.default)("visx-bar", barClassName?.(datum)),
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
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.GlyphSeries, {
		...props,
		enableEvents: false,
		renderGlyph
	});
};
module.exports = SlottedBarSeries;

//# sourceMappingURL=slotted-bar-series.cjs.map