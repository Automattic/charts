// src/components/tooltip/private/at-nearest-date.ts
const timeOf = (datum) => datum.date?.getTime();
/**
* Lists every registered series at the nearest datum's date, each with its own point there.
*
* The pointer hands each series its own nearest point, which for a series that skips that date, or that the pointer sits nearer another date of, is a neighbor's.
*
* @param tooltipData - The tooltip data visx collected.
* @param registry    - The chart's data registry.
* @return The tooltip data, unchanged when the nearest datum has no date.
*/
const atNearestDate = (tooltipData, registry) => {
	const nearest = tooltipData?.nearestDatum?.datum;
	const time = nearest ? timeOf(nearest) : void 0;
	if (!tooltipData || time === void 0) return tooltipData;
	const datumByKey = {};
	for (const { key, data } of registry?.entries() ?? []) {
		const index = data.findIndex((datum) => timeOf(datum) === time);
		if (index !== -1) datumByKey[key] = {
			key,
			index,
			datum: data[index]
		};
	}
	for (const [key, entry] of Object.entries(tooltipData.datumByKey)) if (!datumByKey[key] && timeOf(entry.datum) === time) datumByKey[key] = entry;
	return {
		...tooltipData,
		datumByKey
	};
};
exports.atNearestDate = atNearestDate;

//# sourceMappingURL=at-nearest-date.cjs.map