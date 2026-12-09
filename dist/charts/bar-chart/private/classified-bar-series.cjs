const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _visx_xychart = require("@visx/xychart");
let clsx = require("clsx");
let react = require("react");
const require_band_scale = require("./band-scale.cjs");
const require_comparison_bars_geometry = require("./comparison-bars-geometry.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/bar-chart/private/classified-bar-series.tsx
const ClassifiedBarSeries = ({ barClassName, primaryKeys, groupPadding, opacity, ...props }) => {
	const { xScale, yScale, horizontal } = (0, react.useContext)(_visx_xychart.DataContext);
	const bandScale = horizontal ? yScale : xScale;
	const valueScale = horizontal ? xScale : yScale;
	const groupScale = (0, react.useMemo)(() => require_band_scale.createGroupScale(primaryKeys, bandScale?.bandwidth?.() ?? 0, groupPadding), [
		primaryKeys,
		bandScale,
		groupPadding
	]);
	const renderGlyph = (0, react.useCallback)(({ datum, x, y, color, onBlur, onFocus, onPointerMove, onPointerOut, onPointerUp }) => {
		if (!bandScale?.bandwidth || !valueScale) return null;
		const baseline = require_comparison_bars_geometry.getValueScaleBaseline(valueScale);
		const position = Number(bandScale((horizontal ? props.yAccessor : props.xAccessor)(datum))) + (groupScale(props.dataKey) ?? 0);
		const value = horizontal ? x : y;
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
			className: (0, clsx.default)("visx-bar", barClassName(datum)),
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
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.GlyphSeries, {
		...props,
		renderGlyph
	});
};
module.exports = ClassifiedBarSeries;

//# sourceMappingURL=classified-bar-series.cjs.map