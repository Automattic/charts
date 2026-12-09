const require_tick_decimals = require("../../private/tick-decimals.cjs");
const require_category = require("./category.cjs");
const require_value_domain = require("./value-domain.cjs");
// src/charts/bar-chart/private/stack-layout.ts
/**
* Sums the series at each category, positives and negatives apart, calling `onSegment` with where each reading runs.
*
* @param series    - The series to stack, bottom first.
* @param onSegment - Receives each reading's series, category and segment.
* @return The extent at each category.
*/
function stackSeries(series, onSegment) {
	const extents = /* @__PURE__ */ new Map();
	for (const { label, data } of series) {
		const seen = /* @__PURE__ */ new Set();
		for (const point of data) {
			const value = require_value_domain.getBarValue(point);
			const key = require_category.categoryKey(point);
			if (!Number.isFinite(value) || seen.has(key)) continue;
			seen.add(key);
			const extent = extents.get(key) ?? [0, 0];
			const side = value < 0 ? 0 : 1;
			const start = extent[side];
			extent[side] = start + value;
			extents.set(key, extent);
			onSegment?.(label, key, {
				start,
				end: start + value
			});
		}
	}
	return extents;
}
/**
* Stacks the series in order at each category, positives up and negatives down from zero, and sums comparisons into one bar.
*
* @param series     - The series to stack, bottom first.
* @param comparison - The comparison series to sum, and the key their bar is drawn under.
* @return The stack layout.
*/
function getStackLayout(series, comparison) {
	const segments = new Map(series.map(({ label }) => [label, /* @__PURE__ */ new Map()]));
	const extents = stackSeries(series, (label, key, segment) => segments.get(label)?.set(key, segment));
	const comparisonExtents = comparison ? stackSeries(comparison.series) : /* @__PURE__ */ new Map();
	if (comparison) segments.set(comparison.key, new Map([...comparisonExtents].map(([key, [low, high]]) => [key, high > 0 ? {
		start: low,
		end: high
	} : {
		start: 0,
		end: low
	}])));
	let extent = null;
	for (const [low, high] of [...extents.values(), ...comparisonExtents.values()]) extent = extent ? [Math.min(extent[0], low), Math.max(extent[1], high)] : [low, high];
	return {
		segmentOf: (key, datum) => segments.get(key)?.get(require_category.categoryKey(datum)),
		extentAt: (category, key) => {
			const [low, high] = (key !== void 0 && key === comparison?.key ? comparisonExtents : extents).get(require_category.categoryKey(category)) ?? [0, 0];
			return [low, high];
		},
		extent
	};
}
/**
* The series of a comparison total: at each category the comparisons have a reading, the net of their readings.
*
* @param comparisons - The comparison series to sum.
* @param label       - The total's key.
* @return The total, a comparison series named `label`.
*/
function getComparisonTotalSeries(comparisons, label) {
	const totals = /* @__PURE__ */ new Map();
	for (const { data } of comparisons) {
		const seen = /* @__PURE__ */ new Set();
		for (const point of data) {
			const key = require_category.categoryKey(point);
			const value = require_value_domain.getBarValue(point);
			if (seen.has(key)) continue;
			seen.add(key);
			const total = totals.get(key);
			if (!total) totals.set(key, {
				label: point.label,
				date: point.date,
				value: Number.isFinite(value) ? value : null
			});
			else if (Number.isFinite(value)) total.value = (total.value ?? 0) + value;
		}
	}
	return {
		label,
		data: [...totals.values()],
		options: { type: "comparison" }
	};
}
/**
* The value domain of a computed stack, falling back to an empty chart's domain.
*
* @param stack        - The precomputed stack.
* @param tickDecimals - The value axis precision, when set.
* @return The extent widened for tick precision, or the empty chart domain.
*/
function getStackedValueDomain(stack, tickDecimals) {
	const { extent } = stack;
	const domain = !extent || extent[0] === extent[1] ? [...require_value_domain.EMPTY_DOMAIN] : extent;
	return require_tick_decimals.getTickDecimalsDomain(domain, tickDecimals) ?? domain;
}
exports.getComparisonTotalSeries = getComparisonTotalSeries;
exports.getStackLayout = getStackLayout;
exports.getStackedValueDomain = getStackedValueDomain;

//# sourceMappingURL=stack-layout.cjs.map