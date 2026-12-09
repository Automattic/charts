let _wordpress_i18n = require("@wordpress/i18n");
const require_readings = require("../../private/readings.cjs");
// src/charts/area-chart/private/validate-data.ts
/**
* Up-front data validation. Returns a localised error message when the chart
* cannot safely render, otherwise `null`. Catches the cases that would
* NaN-cascade through the tick formatter and stack layout: empty top-level
* array, empty per-series data, null/NaN values, invalid dates.
*
* @param data - Series data passed to AreaChart.
* @return Error message, or `null` if the data is renderable.
*/
const validateData = (data) => {
	if (!data?.length) return (0, _wordpress_i18n.__)("No data available", "jetpack-charts");
	if (data.some((series) => !series.data?.length)) return (0, _wordpress_i18n.__)("No data available", "jetpack-charts");
	if (data.some((series) => series.data.some((point) => require_readings.isInvalidReading(point.value, { allowMissing: false }) || "date" in point && point.date && isNaN(point.date.getTime())))) return (0, _wordpress_i18n.__)("Invalid data", "jetpack-charts");
	return null;
};
exports.validateData = validateData;

//# sourceMappingURL=validate-data.cjs.map