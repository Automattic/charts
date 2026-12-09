const require_tick_decimals = require("../../private/tick-decimals.cjs");
// src/charts/bar-chart/private/value-domain.ts
/** Domain for a value axis that has nothing to scale, so its ticks still read 0 to 1. */
const EMPTY_DOMAIN = [0, 1];
/**
* The value a bar is drawn at, preferring `visualValue` so a zero still shows a sliver.
*
* A missing reading is NaN, not null: `ComparisonBars` coerces the value with `Number()`,
* which turns null into 0 and would draw a comparison shadow at the baseline.
*
* @param point - A data point handed to visx.
* @return The bar value, or NaN when the bucket has no reading.
*/
const getBarValue = (point) => {
	const enhanced = point;
	return (enhanced?.visualValue !== void 0 ? enhanced.visualValue : point?.value) ?? NaN;
};
/**
* Whether visx renders a bar for a point.
*
* @param point - A data point handed to visx.
* @return True when the point has a finite bar value.
*/
const isBarRendered = (point) => Number.isFinite(getBarValue(point));
/**
* An explicit domain for the value scale, or null to let visx fit one to the data.
*
* Zero goes into the domain here rather than through the scale's `zero` flag: visx applies
* `nice` before `zero`, which would leave the axis topping out at a raw maximum.
*
* @param data             - Every series handed to the chart.
* @param includeZero      - Whether the domain must span zero.
* @param isSeriesRendered - Whether visx mounts a series, i.e. the legend shows it.
* @param tickDecimals     - The value axis's `tickDecimals`.
* @return Value domain, or null when visx should fit its own.
*/
const getValueScaleDomain = (data, includeZero, isSeriesRendered, tickDecimals) => {
	let min = 1e400;
	let max = -1e400;
	for (const series of data) {
		if (!isSeriesRendered(series)) continue;
		for (const point of series.data) {
			const value = getBarValue(point);
			if (!Number.isFinite(value)) continue;
			min = Math.min(min, value);
			max = Math.max(max, value);
		}
	}
	if (min === 1e400) return [...EMPTY_DOMAIN];
	let domain = null;
	if (min === max) domain = min === 0 ? [...EMPTY_DOMAIN] : [Math.min(0, min), Math.max(0, max)];
	else if (includeZero) domain = [Math.min(0, min), Math.max(0, max)];
	return require_tick_decimals.getTickDecimalsDomain(domain ?? [min, max], tickDecimals) ?? domain;
};
exports.EMPTY_DOMAIN = EMPTY_DOMAIN;
exports.getBarValue = getBarValue;
exports.getValueScaleDomain = getValueScaleDomain;
exports.isBarRendered = isBarRendered;

//# sourceMappingURL=value-domain.cjs.map