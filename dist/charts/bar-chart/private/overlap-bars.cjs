const require_perceptual_color = require("../../../providers/chart-context/private/perceptual-color.cjs");
const require_color_utils = require("../../../utils/color-utils.cjs");
// src/charts/bar-chart/private/overlap-bars.ts
const PRIMARY_SLOT = "primary";
const COMPARISON_SLOT = "comparison";
const OVERLAP_SLOTS = [PRIMARY_SLOT, COMPARISON_SLOT];
const isComparisonSeries = (series) => series.options?.type === "comparison";
const SEARCH_STEPS = 16;
/**
* Places each series of an overlap layout: primaries in one slot and comparisons in the other, with each `group` a layer, back to front in order of first appearance.
*
* @param series - The series to place.
* @return Each series' placement, by index.
*/
function getOverlapPlacements(series) {
	const layerByGroup = /* @__PURE__ */ new Map();
	series.forEach(({ group }) => {
		if (!layerByGroup.has(group)) layerByGroup.set(group, layerByGroup.size);
	});
	const layerCount = layerByGroup.size;
	return series.map((item) => {
		const layer = layerByGroup.get(item.group) ?? 0;
		return {
			slot: item.options?.type === "comparison" ? COMPARISON_SLOT : PRIMARY_SLOT,
			layer,
			thickness: layerCount > 1 ? 1 - layer * .5 / (layerCount - 1) : 1
		};
	});
}
/**
* Blends `from` toward `to` and returns the blend nearest the point where `passes` changes, on its passing side.
*
* @param from   - Where the blend starts.
* @param to     - Where the blend ends.
* @param passes - A test that changes at most once along the blend.
* @return A hex color.
*/
function blendToEdge(from, to, passes) {
	const passesAtStart = passes(from);
	let low = 0;
	let high = 1;
	for (let step = 0; step < SEARCH_STEPS; step++) {
		const middle = (low + high) / 2;
		if (passes(require_color_utils.mixHexColors(from, to, middle)) === passesAtStart) low = middle;
		else high = middle;
	}
	return require_color_utils.mixHexColors(from, to, passesAtStart ? low : high);
}
const awayFrom = (background) => require_perceptual_color.contrastRatio(background, "#000000") >= require_perceptual_color.contrastRatio(background, "#ffffff") ? "#000000" : "#ffffff";
const opposite = (end) => end === "#000000" ? "#ffffff" : "#000000";
/**
* The tone of a color nearest the background that keeps 3:1 against it.
*
* @param color      - A hex color.
* @param background - The hex chart background.
* @return A hex color.
*/
function tintWithContrast(color, background) {
	const passes = (tone) => require_perceptual_color.contrastRatio(tone, background) >= 3;
	return blendToEdge(color, passes(color) ? background : awayFrom(background), passes);
}
/**
* The tone of a color nearest the original that keeps 3:1 against the bar it is drawn over, on the far side of that bar from the background when that side can reach 3:1.
*
* @param color      - A hex color.
* @param under      - The hex color of the bar behind it.
* @param background - The hex chart background.
* @return A hex color.
*/
function shadeWithContrast(color, under, background) {
	const passes = (tone) => require_perceptual_color.contrastRatio(tone, under) >= 3;
	const start = require_perceptual_color.contrastRatio(color, background) > require_perceptual_color.contrastRatio(under, background) ? color : under;
	if (passes(start)) return start;
	const away = awayFrom(background);
	return blendToEdge(start, passes(away) ? away : opposite(away), passes);
}
/**
* The colors an overlap layout fills its series with: per slot, the back layer tinted to 3:1 against the background and each layer in front shaded to 3:1 against the one behind. A slot whose front-most series has its own `stroke` keeps its colors as given.
*
* @param series     - Every series of the chart.
* @param colors     - Each series' resolved color.
* @param slotColors - The palette color of each slot, primaries first.
* @param background - The hex chart background.
* @return Each series' fill, by index.
*/
function getOverlapBarColors(series, colors, slotColors, background) {
	const placements = getOverlapPlacements(series);
	const barColors = [...colors];
	OVERLAP_SLOTS.forEach((slot, slotIndex) => {
		const members = placements.flatMap((placement, index) => placement.slot === slot ? [{
			index,
			layer: placement.layer
		}] : []);
		if (!members.length) return;
		const layers = [...new Set(members.map(({ layer }) => layer))].sort((a, b) => a - b);
		const back = members.find(({ layer }) => layer === layers[0]);
		const base = back && series[back.index].options?.stroke ? colors[back.index] : slotColors[slotIndex];
		if (members.some(({ index, layer }) => layer === layers[layers.length - 1] && !!series[index].options?.stroke) || !require_color_utils.isValidHexColor(base) || !require_color_utils.isValidHexColor(background)) return;
		const toneByLayer = /* @__PURE__ */ new Map();
		let under;
		layers.forEach((layer) => {
			const tone = under === void 0 ? tintWithContrast(base, background) : shadeWithContrast(base, under, background);
			toneByLayer.set(layer, tone);
			under = tone;
		});
		members.forEach(({ index, layer }) => {
			barColors[index] = toneByLayer.get(layer) ?? colors[index];
		});
	});
	return barColors;
}
exports.COMPARISON_SLOT = COMPARISON_SLOT;
exports.PRIMARY_SLOT = PRIMARY_SLOT;
exports.getOverlapBarColors = getOverlapBarColors;
exports.getOverlapPlacements = getOverlapPlacements;
exports.isComparisonSeries = isComparisonSeries;
exports.shadeWithContrast = shadeWithContrast;
exports.tintWithContrast = tintWithContrast;

//# sourceMappingURL=overlap-bars.cjs.map