let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_selected_ring = require("../../private/selected-ring/selected-ring.cjs");
const require_band_scale = require("./band-scale.cjs");
const require_comparison_bars_geometry = require("./comparison-bars-geometry.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/bar-chart/private/selected-bar-ring.tsx
/**
* Marks the keyboard-selected slot with a two-tone ring outside its edge, so the ring reads against any bar color.
*
* @param props              - Component props.
* @param props.chartId      - The chart's id, which keeps the clip path unique on a page with several charts.
* @param props.selected     - The selected slot.
* @param props.slotKeys     - The slots, in the order the band lays them out.
* @param props.groupPadding - The padding between slots.
* @param props.horizontal   - Whether the bars run horizontally.
* @param props.xAccessor    - Reads a datum's x value.
* @param props.yAccessor    - Reads a datum's y value.
* @return The ring, or nothing when the slot has no position.
*/
const SelectedBarRing = ({ chartId, selected, slotKeys, groupPadding, horizontal, xAccessor, yAccessor }) => {
	const context = (0, react.useContext)(_visx_xychart.DataContext);
	const bandScale = horizontal ? context?.yScale : context?.xScale;
	const valueScale = horizontal ? context?.xScale : context?.yScale;
	const bandwidth = bandScale?.bandwidth?.() ?? 0;
	const [category] = selected.data;
	if (!bandScale || !valueScale || !bandwidth || !category) return null;
	const groupScale = require_band_scale.createGroupScale(slotKeys, bandwidth, groupPadding);
	const slotOffset = groupScale(selected.slotKey);
	const bandPosition = Number(bandScale((horizontal ? yAccessor : xAccessor)(category)));
	if (slotOffset == null || !Number.isFinite(bandPosition)) return null;
	const valuePositions = selected.valueExtent ? selected.valueExtent.map((value) => require_comparison_bars_geometry.getValueScalePosition(valueScale, value)) : [require_comparison_bars_geometry.getValueScaleBaseline(valueScale), ...selected.data.map((datum) => Number(valueScale(Number((horizontal ? xAccessor : yAccessor)(datum)))))];
	const rect = require_comparison_bars_geometry.computeSlotRect({
		horizontal,
		bandPosition,
		slotOffset,
		slotThickness: groupScale.bandwidth(),
		valuePositions,
		widthFactor: selected.thickness
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_selected_ring.SelectedRing, {
		chartId,
		d: `M${rect.x} ${rect.y}h${rect.width}v${rect.height}h${-rect.width}Z`,
		side: "outside",
		testId: "bar-chart-selected-ring"
	});
};
exports.SelectedBarRing = SelectedBarRing;

//# sourceMappingURL=selected-bar-ring.cjs.map