import { useGlobalChartsTheme } from "../../providers/chart-context/hooks/use-global-charts-theme.js";
// src/charts/private/use-compact-when-short.ts
/**
* Whether a `compactWhenShort` chart is compact, and the margin it then defaults to.
*
* Reads the height the chart was given, not the measured plot area: that grows once the legend
* is hidden and would flip the chart straight back. A zero height is unmeasured, not short.
*
* @param enabled - The chart's `compactWhenShort` prop.
* @param height  - The height the chart was given.
* @return Whether the chart is compact, and the compact margin when it is.
*/
const useCompactWhenShort = (enabled, height) => {
	const { compactWhenShort } = useGlobalChartsTheme();
	const isCompact = enabled && (height ?? 0) > 0 && height < compactWhenShort.below;
	return {
		isCompact,
		compactMargin: isCompact ? compactWhenShort.margin : void 0
	};
};
export { useCompactWhenShort };

//# sourceMappingURL=use-compact-when-short.js.map