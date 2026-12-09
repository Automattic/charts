let _automattic_number_formatters = require("@automattic/number-formatters");
// src/utils/format-percentage.ts
/**
* Format a percentage value with smart decimal handling.
* Uses `@automattic/number-formatters` for consistent formatting.
* Removes unnecessary trailing zeros and caps at 2 decimal places.
*
* @param value - The percentage value (0-100 range)
* @return Formatted percentage string (e.g., "30%", "30.1%", "30.25%")
*/
const formatPercentage = (value) => {
	return (0, _automattic_number_formatters.formatNumber)(value / 100, { numberFormatOptions: {
		style: "percent",
		minimumFractionDigits: 0,
		maximumFractionDigits: 2
	} });
};
exports.formatPercentage = formatPercentage;

//# sourceMappingURL=format-percentage.cjs.map