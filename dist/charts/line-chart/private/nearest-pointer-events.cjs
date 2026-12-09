let _visx_vendor_d3_array = require("@visx/vendor/d3-array");
let _visx_xychart = require("@visx/xychart");
let react = require("react");
// src/charts/line-chart/private/nearest-pointer-events.tsx
/**
* Find the datum nearest a pointer along x, in one series sorted by x.
*
* @param data      - The series' registered data, in ascending x order.
* @param xAccessor - Reads a datum's x value.
* @param xScale    - The chart's x scale.
* @param x         - Pointer x in SVG coordinates.
* @return Index of the nearest datum and its distance, or index -1 when none has a position.
*/
function nearestByX(data, xAccessor, xScale, x) {
	return (typeof xScale.invert === "function" ? [(0, _visx_vendor_d3_array.bisector)(xAccessor).left(data, xScale.invert(x))].flatMap((index) => [index - 1, index]) : data.map((_datum, index) => index)).filter((index) => index >= 0 && index < data.length).reduce((best, index) => {
		const distance = Math.abs(Number(xScale(xAccessor(data[index]))) - x);
		return distance < best.distance ? {
			index,
			distance
		} : best;
	}, {
		index: -1,
		distance: 1e400
	});
}
/**
* Pick the candidate to report: the closest placed reading, else the closest bucket with no reading along x.
*
* @param candidates - One candidate per series.
* @return The chosen candidate's params, or undefined when there are none.
*/
function pickNearest(candidates) {
	const placed = candidates.map(({ params }) => params).filter((params) => Number.isFinite(params.distanceY));
	const missing = candidates.filter(({ isMissing }) => isMissing).map(({ params }) => params);
	const distance = (params) => placed.length ? Math.hypot(params.distanceX ?? 0, params.distanceY ?? 0) : params.distanceX ?? 0;
	return (placed.length ? placed : missing).reduce((best, params) => !best || distance(params) < distance(best) ? params : best, void 0);
}
/**
* Report pointer events at the nearest datum, including a bucket with no reading.
*
* visx's own nearest search measures y distance too, which is NaN for a null value, so a pointer
* over a bucket where no series has a reading fires no event at all.
*
* @param props               - Handlers to call.
* @param props.onPointerDown - Receives the nearest datum on pointer down.
* @param props.onPointerMove - Receives the nearest datum on pointer move.
* @param props.onPointerUp   - Receives the nearest datum on pointer up.
* @return No visual content.
*/
function NearestPointerEvents({ onPointerDown, onPointerMove, onPointerUp }) {
	const { xScale, yScale, dataRegistry } = (0, react.useContext)(_visx_xychart.DataContext);
	const findNearest = (0, react.useCallback)((params) => {
		const point = params?.svgPoint;
		if (!point || !xScale || !yScale || !dataRegistry) return;
		const candidates = [];
		for (const key of dataRegistry.keys()) {
			const entry = dataRegistry.get(key);
			if (!entry) continue;
			const { index, distance } = nearestByX(entry.data, entry.xAccessor, xScale, point.x);
			if (index < 0) continue;
			const datum = entry.data[index];
			const value = entry.yAccessor(datum);
			candidates.push({
				params: {
					event: params.event,
					svgPoint: point,
					key,
					datum,
					index,
					distanceX: distance,
					distanceY: Math.abs(Number(yScale(value)) - point.y)
				},
				isMissing: value == null
			});
		}
		return pickNearest(candidates);
	}, [
		xScale,
		yScale,
		dataRegistry
	]);
	const handlers = (0, react.useMemo)(() => {
		const report = (handler) => handler && ((params) => {
			const nearest = findNearest(params);
			if (nearest) handler(nearest);
		});
		return {
			pointerdown: report(onPointerDown),
			pointermove: report(onPointerMove),
			pointerup: report(onPointerUp)
		};
	}, [
		findNearest,
		onPointerDown,
		onPointerMove,
		onPointerUp
	]);
	(0, _visx_xychart.useEventEmitter)("pointerdown", handlers.pointerdown);
	(0, _visx_xychart.useEventEmitter)("pointermove", handlers.pointermove);
	(0, _visx_xychart.useEventEmitter)("pointerup", handlers.pointerup);
	return null;
}
exports.NearestPointerEvents = NearestPointerEvents;

//# sourceMappingURL=nearest-pointer-events.cjs.map