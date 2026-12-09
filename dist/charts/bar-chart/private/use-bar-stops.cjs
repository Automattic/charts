let react = require("react");
const require_category = require("./category.cjs");
// src/charts/bar-chart/private/use-bar-stops.ts
/**
* Lays out the keyboard stops: one per slot and category in a slotted layout, else one per primary bar, series-major within each category.
*
* @param barSlots       - The overlap or stacked slots, or undefined for a grouped layout.
* @param primaryEntries - The visible primary series.
* @return The stops.
*/
function useBarStops(barSlots, primaryEntries) {
	const series = (0, react.useMemo)(() => barSlots ? [] : primaryEntries.map((entry) => entry.series), [barSlots, primaryEntries]);
	return {
		count: barSlots?.positions.length ?? Math.max(0, ...series.map((item) => item.data.length)) * series.length,
		key: (0, react.useMemo)(() => JSON.stringify(barSlots?.keys ?? series.map((item) => item.label)), [barSlots, series]),
		barAt: (0, react.useCallback)((stop) => {
			if (barSlots) {
				const position = barSlots.positions[stop];
				return position && {
					datum: position.datum,
					index: position.dataPointIndex,
					key: position.key
				};
			}
			if (!series.length) return;
			const index = Math.floor(stop / series.length);
			const item = series[stop % series.length];
			const datum = item?.data[index];
			return item && datum ? {
				datum,
				index,
				key: item.label
			} : void 0;
		}, [barSlots, series]),
		stopOf: (0, react.useCallback)((seriesKey, dataPointIndex) => {
			if (barSlots) {
				const hovered = barSlots.entries.find((entry) => entry.series.label === seriesKey)?.series.data[dataPointIndex];
				const slotKey = barSlots.slotOf(seriesKey);
				const stop = hovered ? barSlots.positions.findIndex((position) => position.slotKey === slotKey && require_category.isSameCategory(position.datum, hovered)) : -1;
				return stop >= 0 ? stop : void 0;
			}
			const seriesIndex = series.findIndex((item) => item.label === seriesKey);
			return seriesIndex >= 0 ? dataPointIndex * series.length + seriesIndex : void 0;
		}, [barSlots, series])
	};
}
exports.useBarStops = useBarStops;

//# sourceMappingURL=use-bar-stops.cjs.map