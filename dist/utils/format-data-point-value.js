import { formatNumber } from "@automattic/number-formatters";
import { formatPercentage } from "./format-percentage.js";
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
		case "percentage": return formatPercentage(point.percentage);
		case "value": return formatNumber(point.value);
		case "valueDisplay": return point.valueDisplay || formatNumber(point.value);
		default: return "";
	}
}
export { formatDataPointValue };

//# sourceMappingURL=format-data-point-value.js.map