// src/components/tooltip/private/keyboard-stops.ts
const timeOf = (point) => point?.date?.getTime();
const getXPositions = (series) => {
	const positions = /* @__PURE__ */ new Set();
	for (const { data } of series) for (const point of data) {
		const time = timeOf(point);
		if (time !== void 0) positions.add(time);
	}
	return [...positions].sort((a, b) => a - b);
};
/**
* Keyboard stops over the series: the sorted union of their dates, or array indexes when no point has a date.
*
* Once any point has a date, a series of undated points has no stop.
*
* @param series - The series to step through.
* @return The stop count, and each series' point at a stop.
*/
const getKeyboardStops = (series) => {
	const positions = getXPositions(series);
	if (positions.length === 0) return {
		count: Math.max(0, ...series.map(({ data }) => data.length)),
		membersAt: (stop) => series.flatMap((s) => stop < s.data.length ? [{
			series: s,
			datum: s.data[stop],
			index: stop
		}] : [])
	};
	return {
		count: positions.length,
		membersAt: (stop) => {
			const time = positions[stop];
			if (time === void 0) return [];
			return series.flatMap((s) => {
				const index = s.data.findIndex((point) => timeOf(point) === time);
				return index === -1 ? [] : [{
					series: s,
					datum: s.data[index],
					index
				}];
			});
		}
	};
};
exports.getKeyboardStops = getKeyboardStops;

//# sourceMappingURL=keyboard-stops.cjs.map