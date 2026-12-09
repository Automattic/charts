const require_series_palette = require("./series-palette.cjs");
// src/providers/chart-context/private/catalog-pointers.ts
/** Terminal literals the provider also generates from before its first read, so SSR and the first client render agree. */
const BACKGROUND_FALLBACK = "#ffffff";
const LABEL_FALLBACK = "#1e1e1e";
const LABEL_INVERSE_FALLBACK = "#f0f0f0";
const COMPARISON_FALLBACK = "#707070";
const CATALOG_POINTERS = {
	background: `var(--a8c-charts-color-background, ${BACKGROUND_FALLBACK})`,
	label: `var(--a8c-charts-color-label, ${LABEL_FALLBACK})`,
	labelAxis: "var(--a8c-charts-color-label-axis, #1e1e1e)",
	labelInverse: `var(--a8c-charts-color-label-inverse, ${LABEL_INVERSE_FALLBACK})`,
	labelBackground: "var(--a8c-charts-color-label-background, transparent)",
	grid: "var(--a8c-charts-color-grid, #dbdbdb)",
	axisX: "var(--a8c-charts-color-axis-x, #dbdbdb)",
	tickX: "var(--a8c-charts-color-tick-x, #dbdbdb)",
	axisY: "var(--a8c-charts-color-axis-y, none)",
	tickY: "var(--a8c-charts-color-tick-y, none)",
	annotation: "var(--a8c-charts-color-annotation, #1e1e1e)",
	comparison: `var(--a8c-charts-color-comparison, ${COMPARISON_FALLBACK})`,
	surface: "var(--a8c-charts-color-surface, #fff)",
	surfaceSecondary: "var(--a8c-charts-color-surface-secondary, #f4f4f4)",
	track: "var(--a8c-charts-color-track, #f0f0f0)",
	trendUp: "var(--a8c-charts-color-trend-up, #008030)",
	trendDown: "var(--a8c-charts-color-trend-down, #cc1818)",
	series: require_series_palette.SERIES_PALETTE_POINTERS
};
/**
* The annotation parts visx paints, in the shape `@visx/annotation` takes. `radius`
* rides along as the base the theme and the per-datum styles merge onto.
*/
const ANNOTATION_POINTERS = {
	label: {
		anchorLineStroke: CATALOG_POINTERS.annotation,
		backgroundFill: CATALOG_POINTERS.surface
	},
	connector: { stroke: CATALOG_POINTERS.annotation },
	circleSubject: {
		stroke: "transparent",
		fill: CATALOG_POINTERS.annotation,
		radius: 5
	}
};
exports.ANNOTATION_POINTERS = ANNOTATION_POINTERS;
exports.BACKGROUND_FALLBACK = BACKGROUND_FALLBACK;
exports.CATALOG_POINTERS = CATALOG_POINTERS;
exports.COMPARISON_FALLBACK = COMPARISON_FALLBACK;
exports.LABEL_FALLBACK = LABEL_FALLBACK;
exports.LABEL_INVERSE_FALLBACK = LABEL_INVERSE_FALLBACK;

//# sourceMappingURL=catalog-pointers.cjs.map