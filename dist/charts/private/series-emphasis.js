import { useMemo } from "react";
import { DIMMED_SERIES_OPACITY } from "../../constants.js";
import { warnOnce } from "../../utils/warn-once.js";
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
	if (emphasizedSeries != null && data.length && !known) warnOnce(`series-emphasis-${emphasizedSeries}`, `emphasizedSeries "${emphasizedSeries}" matches no primary series label, so nothing is dimmed.`);
	const shadowedPrimary = useMemo(() => {
		const primaries = data.filter((series) => series.options?.type !== "comparison");
		const primaryByGroup = new Map(primaries.map((series) => [series.group, series.label]));
		const onlyPrimary = primaries.length === 1 ? primaries[0].label : void 0;
		return new Map(data.flatMap((series) => {
			const primary = primaryByGroup.get(series.group) ?? onlyPrimary;
			return series.options?.type === "comparison" && primary ? [[series.label, primary]] : [];
		}));
	}, [data]);
	return useMemo(() => (label) => known && (shadowedPrimary.get(label) ?? label) !== emphasizedSeries ? DIMMED_SERIES_OPACITY : void 0, [
		emphasizedSeries,
		known,
		shadowedPrimary
	]);
}
export { useSeriesEmphasis };

//# sourceMappingURL=series-emphasis.js.map