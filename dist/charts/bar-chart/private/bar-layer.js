import { BarGroup, BarSeries, DataContext } from "@visx/xychart";
import { useContext } from "react";
import ClassifiedBarSeries from "./classified-bar-series.js";
import { getValueScalePosition } from "./comparison-bars-geometry.js";
import { SelectedBarRing } from "./selected-bar-ring.js";
import SlottedBarSeries from "./slotted-bar-series.js";
import StackedBarSeries from "./stacked-bar-series.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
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
	const { xScale, yScale } = useContext(DataContext);
	const valueScale = horizontal ? xScale : yScale;
	const zero = valueScale ? getValueScalePosition(valueScale, 0) : 0;
	return /* @__PURE__ */ jsx("g", {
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
	if (barSlots?.kind === "stacked") bars = /* @__PURE__ */ jsx(StackedBarGroup, {
		horizontal,
		children: barSlots.entries.map(({ series, index }) => /* @__PURE__ */ jsx(StackedBarSeries, {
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
	else if (barSlots) bars = /* @__PURE__ */ jsx("g", {
		className: "visx-bar-group",
		children: barSlots.entries.map(({ series, index }) => /* @__PURE__ */ jsx(SlottedBarSeries, {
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
	else if (barClassName || drawsEmphasis) bars = /* @__PURE__ */ jsx("g", {
		className: "visx-bar-group",
		children: primaryEntries.map(({ series, index }) => /* @__PURE__ */ jsx(ClassifiedBarSeries, {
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
	else bars = /* @__PURE__ */ jsx(BarGroup, {
		padding: groupPadding,
		children: primaryEntries.map(({ series, index }) => /* @__PURE__ */ jsx(BarSeries, {
			dataKey: series.label,
			data: series.data,
			xAccessor,
			yAccessor,
			colorAccessor: getBarBackground(index)
		}, series.label))
	});
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [bars, selectedBar && /* @__PURE__ */ jsx(SelectedBarRing, {
		chartId,
		selected: selectedBar,
		slotKeys: barSlots?.slotKeys ?? primaryKeys,
		groupPadding,
		horizontal,
		xAccessor,
		yAccessor
	})] });
};
export { BarLayer };

//# sourceMappingURL=bar-layer.js.map