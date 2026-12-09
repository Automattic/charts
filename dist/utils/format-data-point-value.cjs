let _automattic_number_formatters = require("@automattic/number-formatters");
const require_format_percentage = require("./format-percentage.cjs");
// src/utils/format-data-point-value.ts
/**
* Formats a data point's figure for display, in the legend and in a segment's accessible name.
*
* @param point   - The data point, with the percentage charts calculated for it.
* @param display - Which figure to show. Defaults to its share of the total.
* @return The formatted figure, or an empty string for 'none'.
*/
function formatDataPointValue(point, display = "percentage") {
	switch (display) {
		case "percentage": return require_format_percentage.formatPercentage(point.percentage);
		case "value": return (0, _automattic_number_formatters.formatNumber)(point.value);
		case "valueDisplay": return point.valueDisplay || (0, _automattic_number_formatters.formatNumber)(point.value);
		default: return "";
	}
}
exports.formatDataPointValue = formatDataPointValue;

//# sourceMappingURL=format-data-point-value.cjs.map