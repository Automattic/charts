// src/charts/bar-chart/private/comparison-constants.ts
/**
* How much wider the comparison bar is than the primary bar. Fallback used when the
* theme value (`barChart.barStyles.comparison.widthFactor`) is absent. Also drives the
* primary narrowing — the primary stays `1 / widthFactor` of the comparison.
*/
const DEFAULT_COMPARISON_WIDTH_FACTOR = 1.5;
/**
* Fraction of each per-series step left as a gap between bars within a single tick.
* Larger = more space between adjacent series; the comparison bar spans `1 - COMPARISON_INNER_GAP` of the step.
*/
const COMPARISON_INNER_GAP = .1;
/**
* Upper clamp on the computed group padding, so bars can never collapse to zero width
* even at very large `widthFactor` values.
*/
const MAX_GROUP_PADDING = .9;
/**
* Factor applied to the category band's `paddingInner` in comparison mode to tighten the
* gap between ticks. `0.75` = a 25% reduction of the tick-gap padding.
*/
const COMPARISON_TICK_GAP_FACTOR = .75;
exports.COMPARISON_INNER_GAP = COMPARISON_INNER_GAP;
exports.COMPARISON_TICK_GAP_FACTOR = COMPARISON_TICK_GAP_FACTOR;
exports.DEFAULT_COMPARISON_WIDTH_FACTOR = DEFAULT_COMPARISON_WIDTH_FACTOR;
exports.MAX_GROUP_PADDING = MAX_GROUP_PADDING;

//# sourceMappingURL=comparison-constants.cjs.map