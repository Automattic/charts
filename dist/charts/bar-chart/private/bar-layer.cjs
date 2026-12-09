let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_classified_bar_series = require("./classified-bar-series.cjs");
const require_comparison_bars_geometry = require("./comparison-bars-geometry.cjs");
const require_selected_bar_ring = require("./selected-bar-ring.cjs");
const require_slotted_bar_series = require("./slotted-bar-series.cjs");
const require_stacked_bar_series = require("./stacked-bar-series.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/bar-chart/private/bar-layer.tsx
const noBarClass = () => void 0;
/**
* Wraps the stacked bars so the entrance animation grows them from the zero line.
*
* Reading the scales here, not in `BarLayer`, keeps the series' own data registration from re-rendering it in a loop.
*
* @param props            - Component props.
* @param props.horizontal - Whether the bars run horizontally.
* @param props.children   - The stacked series.
* @return The group.
*/
const StackedBarGroup = ({ horizontal, children }) => {
	const { xScale, yScale } = (0, react.useContext)(_visx_xychart.DataContext);
	const valueScale = horizontal ? xScale : yScale;
	const zero = valueScale ? require_comparison_bars_geometry.getValueScalePosition(valueScale, 0) : 0;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
		className: "visx-bar-group",
		style: { transformOrigin: horizontal ? `${zero}px 0` : `0 ${zero}px` },
		children
	});
};
/**
* Draws the bars in front of any comparison shadows, stacked or slotted in the layout's slots and grouped by visx otherwise, then the selected bar's ring.
*
* @param props                  - Component props.
* @param props.chartId          - The chart's id, which keeps the ring's clip path unique on a page with several charts.
* @param props.barSlots         - The overlap or stacked slots, or undefined for a grouped layout.
* @param props.selectedBar      - The bar or slot the keyboard has selected.
* @param props.primaryEntries   - The visible primary series, for a grouped layout.
* @param props.primaryKeys      - Their labels, in group order.
* @param props.getBarBackground - Reads a series' bar fill.
* @param props.getSeriesOpacity - Reads a series' opacity, or undefined for full strength.
* @param props.drawsEmphasis    - Whether the host passes `emphasizedSeries`.
* @param props.barClassName     - Adds classes to a bar.
* @param props.groupPadding     - The padding between the bars of a category.
* @param props.horizontal       - Whether the bars run horizontally.
* @param props.xAccessor        - Reads a datum's x value.
* @param props.yAccessor        - Reads a datum's y value.
* @return The bars.
*/
const BarLayer = ({ chartId, barSlots, selectedBar, primaryEntries, primaryKeys, getBarBackground, getSeriesOpacity, drawsEmphasis, barClassName, groupPadding, horizontal, xAccessor, yAccessor }) => {
	let bars;
	if (barSlots?.kind === "stacked") bars = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(StackedBarGroup, {
		horizontal,
		children: barSlots.entries.map(({ series, index }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_stacked_bar_series, {
			dataKey: series.label,
			data: series.data,
			xAccessor,
			yAccessor,
			colorAccessor: getBarBackground(index),
			opacity: getSeriesOpacity(series.label),
			barClassName,
			slotKeys: barSlots.slotKeys,
			slotKey: barSlots.slotOf(series.label),
			groupPadding,
			stack: barSlots.stack
		}, series.label))
	});
	else if (barSlots) bars = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
		className: "visx-bar-group",
		children: barSlots.entries.map(({ series, index }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_slotted_bar_series, {
			dataKey: series.label,
			data: series.data,
			xAccessor,
			yAccessor,
			colorAccessor: getBarBackground(index),
			opacity: getSeriesOpacity(series.label),
			barClassName,
			slotKeys: barSlots.slotKeys,
			slotKey: barSlots.slotOf(series.label),
			thickness: barSlots.thicknessOf(series.label),
			groupPadding
		}, series.label))
	});
	else if (barClassName || drawsEmphasis) bars = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
		className: "visx-bar-group",
		children: primaryEntries.map(({ series, index }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_classified_bar_series, {
			dataKey: series.label,
			data: series.data,
			xAccessor,
			yAccessor,
			colorAccessor: getBarBackground(index),
			opacity: getSeriesOpacity(series.label),
			barClassName: barClassName ?? noBarClass,
			primaryKeys,
			groupPadding
		}, series.label))
	});
	else bars = /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.BarGroup, {
		padding: groupPadding,
		children: primaryEntries.map(({ series, index }) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_xychart.BarSeries, {
			dataKey: series.label,
			data: series.data,
			xAccessor,
			yAccessor,
			colorAccessor: getBarBackground(index)
		}, series.label))
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [bars, selectedBar && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_selected_bar_ring.SelectedBarRing, {
		chartId,
		selected: selectedBar,
		slotKeys: barSlots?.slotKeys ?? primaryKeys,
		groupPadding,
		horizontal,
		xAccessor,
		yAccessor
	})] });
};
exports.BarLayer = BarLayer;

//# sourceMappingURL=bar-layer.cjs.map