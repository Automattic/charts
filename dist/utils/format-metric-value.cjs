let _automattic_number_formatters = require("@automattic/number-formatters");
// src/utils/format-metric-value.ts
/**
* Format a numeric metric value based on type, precision and scale.
* Supports currency, number and percentage, using `@automattic/number-formatters`.
*
* @param value                  - The value to format
* @param type                   - The type of formatting to apply
* @param options                - Formatting options
* @param options.decimals       - Number of decimal places to show
* @param options.useMultipliers - Whether to use K, M, B suffixes for large numbers
* @param options.signDisplay    - Controls when to display the sign (auto, always, never, exceptZero)
* @return Formatted string
*/
const formatMetricValue = (value, type = "number", { decimals, useMultipliers = false, signDisplay } = {}) => {
	if (value === null || value === void 0) return "";
	const numericValue = Number(value);
	if (isNaN(numericValue)) return "";
	switch (type) {
		case "currency": return `$${useMultipliers ? (0, _automattic_number_formatters.formatNumberCompact)(numericValue, {
			decimals: decimals ?? 2,
			numberFormatOptions: {
				maximumFractionDigits: decimals ?? 2,
				signDisplay
			}
		}) : (0, _automattic_number_formatters.formatNumber)(numericValue, {
			decimals: decimals ?? 2,
			numberFormatOptions: { signDisplay }
		})}`;
		case "average":
			if (!Number.isFinite(numericValue)) return "—";
			return (0, _automattic_number_formatters.formatNumber)(numericValue, {
				decimals: decimals ?? 0,
				numberFormatOptions: {
					style: "percent",
					signDisplay: signDisplay ?? "exceptZero"
				}
			});
		default: return useMultipliers ? (0, _automattic_number_formatters.formatNumberCompact)(numericValue, {
			decimals: decimals ?? 0,
			numberFormatOptions: {
				maximumFractionDigits: decimals ?? 0,
				signDisplay
			}
		}) : (0, _automattic_number_formatters.formatNumber)(numericValue, {
			decimals: decimals ?? 0,
			numberFormatOptions: { signDisplay }
		});
	}
};
exports.formatMetricValue = formatMetricValue;

//# sourceMappingURL=format-metric-value.cjs.map