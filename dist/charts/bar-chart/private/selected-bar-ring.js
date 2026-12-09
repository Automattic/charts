import { DataContext } from "@visx/xychart";
import { useContext } from "react";
import { SelectedRing } from "../../private/selected-ring/selected-ring.js";
import { createGroupScale } from "./band-scale.js";
import { computeSlotRect, getValueScaleBaseline, getValueScalePosition } from "./comparison-bars-geometry.js";
import { jsx } from "react/jsx-runtime";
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
	const context = useContext(DataContext);
	const bandScale = horizontal ? context?.yScale : context?.xScale;
	const valueScale = horizontal ? context?.xScale : context?.yScale;
	const bandwidth = bandScale?.bandwidth?.() ?? 0;
	const [category] = selected.data;
	if (!bandScale || !valueScale || !bandwidth || !category) return null;
	const groupScale = createGroupScale(slotKeys, bandwidth, groupPadding);
	const slotOffset = groupScale(selected.slotKey);
	const bandPosition = Number(bandScale((horizontal ? yAccessor : xAccessor)(category)));
	if (slotOffset == null || !Number.isFinite(bandPosition)) return null;
	const valuePositions = selected.valueExtent ? selected.valueExtent.map((value) => getValueScalePosition(valueScale, value)) : [getValueScaleBaseline(valueScale), ...selected.data.map((datum) => Number(valueScale(Number((horizontal ? xAccessor : yAccessor)(datum)))))];
	const rect = computeSlotRect({
		horizontal,
		bandPosition,
		slotOffset,
		slotThickness: groupScale.bandwidth(),
		valuePositions,
		widthFactor: selected.thickness
	});
	return /* @__PURE__ */ jsx(SelectedRing, {
		chartId,
		d: `M${rect.x} ${rect.y}h${rect.width}v${rect.height}h${-rect.width}Z`,
		side: "outside",
		testId: "bar-chart-selected-ring"
	});
};
export { SelectedBarRing };

//# sourceMappingURL=selected-bar-ring.js.map