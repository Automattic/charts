const require_perceptual_color = require("../../../providers/chart-context/private/perceptual-color.cjs");
const require_color_utils = require("../../../utils/color-utils.cjs");
// src/charts/heatmap-chart/private/heatmap-scale.ts
/** Contrast the lowest step aims for against the background and the empty cell. */
const HEATMAP_LOW_CONTRAST = 2.5;
const STEPS = 200;
const ramp = (from, to) => Array.from({ length: 201 }, (_, step) => require_color_utils.mixHexColors(from, to, step / STEPS));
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
	const backgroundLuminance = require_color_utils.relativeLuminance(background);
	const ownSide = require_color_utils.relativeLuminance(primary) > backgroundLuminance ? "#ffffff" : "#000000";
	const otherSide = ownSide === "#ffffff" ? "#000000" : "#ffffff";
	const extreme = require_perceptual_color.contrastRatio(ownSide, background) >= 9 || require_perceptual_color.contrastRatio(ownSide, background) >= require_perceptual_color.contrastRatio(otherSide, background) ? ownSide : otherSide;
	const onExtremeSide = (color) => extreme === "#ffffff" ? require_color_utils.relativeLuminance(color) > backgroundLuminance : require_color_utils.relativeLuminance(color) < backgroundLuminance;
	const deepening = ramp(primary, extreme);
	const high = deepening.find((color) => require_perceptual_color.contrastRatio(color, background) >= 9) ?? extreme;
	const path = [...ramp(background, primary), ...deepening];
	const spread = path.slice(0, path.indexOf(high) + 1).filter((color) => onExtremeSide(color) && require_perceptual_color.contrastRatio(color, background) >= 2 && require_perceptual_color.contrastRatio(color, high) >= 2);
	const surroundings = emptyCell ? [background, emptyCell] : [background];
	const weakest = (color) => Math.min(...surroundings.map((other) => require_perceptual_color.contrastRatio(color, other)));
	return {
		low: spread.find((color) => weakest(color) >= 2.5) ?? spread.find((color) => weakest(color) >= 2) ?? spread.reduce((best, color) => weakest(color) > weakest(best) ? color : best),
		high
	};
};
exports.HEATMAP_LOW_CONTRAST = HEATMAP_LOW_CONTRAST;
exports.getHeatmapScale = getHeatmapScale;

//# sourceMappingURL=heatmap-scale.cjs.map