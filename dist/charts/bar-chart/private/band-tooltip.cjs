let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_band_scale = require("./band-scale.cjs");
const require_comparison_bars_geometry = require("./comparison-bars-geometry.cjs");
// src/charts/bar-chart/private/band-tooltip.tsx
/**
* Find a category by its painted center, including outer padding and reversed ranges.
* @param data     - Registered series points.
* @param accessor - Category accessor.
* @param scale    - Rendered category band scale.
* @param position - Pointer coordinate on the category axis.
* @return Index of the nearest category, or -1 when none is registered.
*/
function nearestBandIndex(data, accessor, scale, position) {
	let nearest = -1;
	let distance = 1e400;
	data.forEach((datum, index) => {
		const start = scale(accessor(datum));
		if (start === void 0) return;
		const candidate = Math.abs(start + scale.bandwidth() / 2 - position);
		if (candidate < distance) {
			distance = candidate;
			nearest = index;
		}
	});
	return nearest;
}
/**
* How far a pointer sits from a stacked segment along the value axis.
*
* @param segment  - The segment, or undefined when its series has no reading there.
* @param scale    - The value scale.
* @param position - Pointer coordinate on the value axis.
* @return 0 inside the segment, Infinity without one, otherwise the gap to its nearer end.
*/
function distanceToSegment(segment, scale, position) {
	if (!segment) return 1e400;
	const [low, high] = [segment.start, segment.end].map((value) => require_comparison_bars_geometry.getValueScalePosition(scale, value)).sort((a, b) => a - b);
	return Math.max(low - position, 0, position - high);
}
/**
* Correct visx's range-based band inversion, which omits outer padding.
* @param root0               - Registered series selection.
* @param root0.keys          - Visible series keys, back to front where bars overlap.
* @param root0.slots         - Where series share slots: the slots of a category, in the order the band lays them out, the slot each series sits in, and for a stack where each segment runs.
* @param root0.groupPadding  - Padding between grouped bars.
* @param root0.withTooltips  - Whether pointer events update the tooltip.
* @param root0.onPointerDown - Receives the corrected pointer-down datum.
* @param root0.onPointerUp   - Receives the corrected pointer-up datum.
* @param root0.onPointerMove - Receives the corrected datum under a moving pointer.
* @return No visual content.
*/
function BandTooltip({ keys, slots, groupPadding, withTooltips, onPointerDown, onPointerUp, onPointerMove }) {
	const { xScale, yScale, dataRegistry, horizontal } = (0, react.useContext)(_visx_xychart.DataContext);
	const { showTooltip, hideTooltip, updateTooltip } = (0, react.useContext)(_visx_xychart.TooltipContext);
	const scale = horizontal ? yScale : xScale;
	const valueScale = horizontal ? xScale : yScale;
	const bandwidth = scale?.bandwidth?.() ?? 0;
	const groupScale = (0, react.useMemo)(() => require_band_scale.createGroupScale(slots?.keys ?? keys, bandwidth, groupPadding), [
		slots,
		keys,
		bandwidth,
		groupPadding
	]);
	const getSelections = (0, react.useCallback)((params) => {
		const point = params?.svgPoint;
		if (!point || !scale?.bandwidth) return [];
		const position = horizontal ? point.y : point.x;
		const selections = [];
		const bands = [];
		for (const key of keys) {
			const entry = dataRegistry?.get(key);
			if (!entry) continue;
			const accessor = horizontal ? entry.yAccessor : entry.xAccessor;
			const index = nearestBandIndex(entry.data, accessor, scale, position);
			if (index < 0) continue;
			const datum = entry.data[index];
			const band = Number(scale(accessor(datum)));
			const start = band + Number(groupScale(slots ? slots.slotOf(key) : key));
			const end = start + groupScale.step();
			const distance = position >= start && position <= end ? 0 : Math.abs(position - (start + end) / 2);
			const valueDistance = slots?.stack && valueScale ? distanceToSegment(slots.stack.segmentOf(key, datum), valueScale, horizontal ? point.x : point.y) : 0;
			bands.push(band);
			selections.push({
				event: params.event,
				key,
				datum,
				index,
				svgPoint: point,
				distanceX: horizontal ? valueDistance : distance,
				distanceY: horizontal ? distance : valueDistance
			});
		}
		if (!slots) return selections;
		const bandDistance = (band) => Math.abs(band + scale.bandwidth() / 2 - position);
		const hoveredBand = bands.reduce((best, band) => best === void 0 || bandDistance(band) < bandDistance(best) ? band : best, void 0);
		return selections.filter((_, index) => bands[index] === hoveredBand);
	}, [
		scale,
		valueScale,
		dataRegistry,
		horizontal,
		keys,
		slots,
		groupScale
	]);
	const handlePointer = (0, react.useCallback)((params) => {
		const selections = getSelections(params);
		const nearest = selections.reduce((best, selection) => {
			const distance = (value) => Math.hypot(value.distanceX, value.distanceY);
			return !best || distance(selection) <= distance(best) ? selection : best;
		}, void 0);
		if (params?.event.type === "pointermove" && nearest) onPointerMove?.(nearest);
		if (withTooltips && params?.event.type !== "pointerup") {
			if (slots) updateTooltip((state) => ({
				...state,
				tooltipData: void 0
			}));
			selections.forEach(showTooltip);
		}
		const callback = params?.event.type === "pointerdown" ? onPointerDown : onPointerUp;
		if (params?.event.type === "pointermove" || !callback) return;
		if (nearest) callback(nearest);
	}, [
		getSelections,
		withTooltips,
		slots,
		showTooltip,
		updateTooltip,
		onPointerDown,
		onPointerUp,
		onPointerMove
	]);
	(0, _visx_xychart.useEventEmitter)("pointermove", withTooltips ? handlePointer : void 0);
	(0, _visx_xychart.useEventEmitter)("pointerout", withTooltips && slots ? hideTooltip : void 0);
	(0, _visx_xychart.useEventEmitter)("pointerdown", handlePointer);
	(0, _visx_xychart.useEventEmitter)("pointerup", onPointerUp ? handlePointer : void 0);
	return null;
}
exports.BandTooltip = BandTooltip;
exports.nearestBandIndex = nearestBandIndex;

//# sourceMappingURL=band-tooltip.cjs.map