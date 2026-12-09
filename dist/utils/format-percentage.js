import { formatNumber } from "@automattic/number-formatters";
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
	return formatNumber(value / 100, { numberFormatOptions: {
		style: "percent",
		minimumFractionDigits: 0,
		maximumFractionDigits: 2
	} });
};
export { formatPercentage };

//# sourceMappingURL=format-percentage.js.map