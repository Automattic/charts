const require_use_heatmap_colors = require("./use-heatmap-colors.cjs");
// src/charts/heatmap-chart/private/heatmap-buckets.ts
/**
* Split a series into `steps` color buckets of roughly equal population, so a
* cell's shade reports its rank among the other cells rather than its distance
* from the largest one. Ties can leave fewer buckets than asked for.
*
* @param values - The series values, ascending, from `scaleValues`
* @param extent - The extent from `getExtentOf`
* @param steps  - How many color steps to aim for
* @return The thresholds and the step count `getBucketedValue` reads
*/
const getValueBuckets = (values, extent, steps = 5) => {
	const eligible = values.filter((value) => !require_use_heatmap_colors.isEmptyValue(value, extent));
	if (!eligible.length) return {
		thresholds: [],
		steps
	};
	const min = eligible[0];
	const thresholds = [];
	const last = () => thresholds[thresholds.length - 1] ?? min;
	for (let step = 1; step < steps; step++) {
		const index = Math.min(eligible.length - 1, Math.floor(eligible.length * step / steps));
		const cut = eligible[index] > last() ? eligible[index] : eligible.find((value) => value > last());
		if (cut === void 0) break;
		thresholds.push(cut);
	}
	return {
		thresholds,
		steps
	};
};
/**
* Place a value on its bucket, as the 0–1 position of a legend swatch, so a
* cell always matches one. Fewer than two distinct eligible values paints at 1,
* since every cell is then equally the highest.
*
* @param value   - The cell value
* @param buckets - The buckets from `getValueBuckets`
* @return The swatch position between 0 and 1
*/
const getBucketedValue = (value, buckets) => {
	const { thresholds, steps } = buckets;
	if (!thresholds.length) return 1;
	const index = thresholds.filter((threshold) => value >= threshold).length;
	return Math.round(index * (steps - 1) / thresholds.length) / (steps - 1);
};
exports.getBucketedValue = getBucketedValue;
exports.getValueBuckets = getValueBuckets;

//# sourceMappingURL=heatmap-buckets.cjs.map