import { contrastRatio } from "../../../providers/chart-context/private/perceptual-color.js";
import { mixHexColors, relativeLuminance } from "../../../utils/color-utils.js";
// src/charts/heatmap-chart/private/heatmap-scale.ts
/** Contrast the lowest step aims for against the background and the empty cell. */
const HEATMAP_LOW_CONTRAST = 2.5;
const STEPS = 200;
const ramp = (from, to) => Array.from({ length: 201 }, (_, step) => mixHexColors(from, to, step / STEPS));
/**
* The two ends of the heatmap fill scale: toward 2.5:1 against the background and the empty cell at
* the low end, never under 2:1 against the background or the high end, and toward 9:1 at the high end.
*
* @param primary    - The resolved primary color, as six-digit hex.
* @param background - The resolved chart background, as six-digit hex.
* @param emptyCell  - The resolved empty-cell color, as six-digit hex, when it is opaque.
* @return The scale ends, as six-digit hex.
*/
const getHeatmapScale = (primary, background, emptyCell) => {
	const backgroundLuminance = relativeLuminance(background);
	const ownSide = relativeLuminance(primary) > backgroundLuminance ? "#ffffff" : "#000000";
	const otherSide = ownSide === "#ffffff" ? "#000000" : "#ffffff";
	const extreme = contrastRatio(ownSide, background) >= 9 || contrastRatio(ownSide, background) >= contrastRatio(otherSide, background) ? ownSide : otherSide;
	const onExtremeSide = (color) => extreme === "#ffffff" ? relativeLuminance(color) > backgroundLuminance : relativeLuminance(color) < backgroundLuminance;
	const deepening = ramp(primary, extreme);
	const high = deepening.find((color) => contrastRatio(color, background) >= 9) ?? extreme;
	const path = [...ramp(background, primary), ...deepening];
	const spread = path.slice(0, path.indexOf(high) + 1).filter((color) => onExtremeSide(color) && contrastRatio(color, background) >= 2 && contrastRatio(color, high) >= 2);
	const surroundings = emptyCell ? [background, emptyCell] : [background];
	const weakest = (color) => Math.min(...surroundings.map((other) => contrastRatio(color, other)));
	return {
		low: spread.find((color) => weakest(color) >= 2.5) ?? spread.find((color) => weakest(color) >= 2) ?? spread.reduce((best, color) => weakest(color) > weakest(best) ? color : best),
		high
	};
};
export { HEATMAP_LOW_CONTRAST, getHeatmapScale };

//# sourceMappingURL=heatmap-scale.js.map