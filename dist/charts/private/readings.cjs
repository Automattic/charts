let _automattic_number_formatters = require("@automattic/number-formatters");
let _wordpress_i18n = require("@wordpress/i18n");
// src/charts/private/readings.ts
/**
* Whether a value is a reading a scale can place.
*
* @param value - The point's value.
* @return True for a finite number.
*/
const isReading = (value) => typeof value === "number" && Number.isFinite(value);
/**
* Whether a data point's value cannot be drawn.
*
* @param value                - The point's value.
* @param options              - Validation options.
* @param options.allowMissing - Whether `null` is a bucket with no reading rather than a fault.
* @return True when the value is invalid.
*/
const isInvalidReading = (value, { allowMissing }) => value === null ? !allowMissing : value === void 0 || isNaN(value);
/**
* Formats a reading for a tooltip.
*
* @param value - The reading, or null when the bucket has none.
* @return The formatted value.
*/
const formatReading = (value) => value == null ? (0, _wordpress_i18n.__)("No data", "jetpack-charts") : (0, _automattic_number_formatters.formatNumber)(value);
exports.formatReading = formatReading;
exports.isInvalidReading = isInvalidReading;
exports.isReading = isReading;

//# sourceMappingURL=readings.cjs.map