let react = require("react");
const require_constants = require("../../constants.cjs");
const require_warn_once = require("../../utils/warn-once.cjs");
// src/charts/private/series-emphasis.ts
/**
* Resolves `emphasizedSeries` against the primary series.
*
* @param data             - The chart's series.
* @param emphasizedSeries - The label to bring out; null or undefined for none.
* @return An opacity reader, where a comparison series reads as the primary it shadows. A label
* no primary series carries dims nothing and warns once, but not before the data has arrived.
*/
function useSeriesEmphasis(data, emphasizedSeries) {
	const known = emphasizedSeries != null && data.some((series) => series.options?.type !== "comparison" && series.label === emphasizedSeries);
	if (emphasizedSeries != null && data.length && !known) require_warn_once.warnOnce(`series-emphasis-${emphasizedSeries}`, `emphasizedSeries "${emphasizedSeries}" matches no primary series label, so nothing is dimmed.`);
	const shadowedPrimary = (0, react.useMemo)(() => {
		const primaries = data.filter((series) => series.options?.type !== "comparison");
		const primaryByGroup = new Map(primaries.map((series) => [series.group, series.label]));
		const onlyPrimary = primaries.length === 1 ? primaries[0].label : void 0;
		return new Map(data.flatMap((series) => {
			const primary = primaryByGroup.get(series.group) ?? onlyPrimary;
			return series.options?.type === "comparison" && primary ? [[series.label, primary]] : [];
		}));
	}, [data]);
	return (0, react.useMemo)(() => (label) => known && (shadowedPrimary.get(label) ?? label) !== emphasizedSeries ? require_constants.DIMMED_SERIES_OPACITY : void 0, [
		emphasizedSeries,
		known,
		shadowedPrimary
	]);
}
exports.useSeriesEmphasis = useSeriesEmphasis;

//# sourceMappingURL=series-emphasis.cjs.map