const require_color_utils = require("../../../utils/color-utils.cjs");
const require_perceptual_color = require("./perceptual-color.cjs");
/** WCAG 1.4.3 text contrast, which a label drawn on a fill needs from at least one label color. */
const MIN_LABEL_CONTRAST = 4.5;
/** Degrees of hue one unit of OKLCH chroma is worth when ranking candidates by hue. */
const CHROMA_WEIGHT = 300;
/** ΔE00 one unit of OKLCH chroma is worth when ranking candidates by distance. */
const FAR_CHROMA_WEIGHT = 100;
const toCandidate = (hex, oklch = require_perceptual_color.hexToOklch(hex)) => ({
	hex,
	views: require_perceptual_color.hexToViews(hex),
	luminance: require_color_utils.relativeLuminance(hex),
	hue: oklch.hue,
	chroma: oklch.chroma
});
const rank = (candidate, distance, anchorHue) => anchorHue === null ? -(distance + candidate.chroma * FAR_CHROMA_WEIGHT) : (candidate.hue - anchorHue + 360) % 360 - candidate.chroma * CHROMA_WEIGHT;
const LIGHTNESS_STEPS = Array.from({ length: 13 }, (_, step) => .45 + step * .025);
const CHROMA_STEPS = [
	.12,
	.15,
	.18,
	.21
];
const HUE_STEPS = Array.from({ length: 72 }, (_, step) => step * 5);
let candidateGrid = null;
const getCandidateGrid = () => {
	if (!candidateGrid) {
		const seen = /* @__PURE__ */ new Set();
		candidateGrid = [];
		for (const lightness of LIGHTNESS_STEPS) for (const chroma of CHROMA_STEPS) for (const hue of HUE_STEPS) {
			const hex = require_perceptual_color.oklchToHex(lightness, chroma, hue);
			if (hex && !seen.has(hex)) {
				seen.add(hex);
				candidateGrid.push(toCandidate(hex, {
					hue,
					chroma
				}));
			}
		}
	}
	return candidateGrid;
};
const legiblePools = /* @__PURE__ */ new Map();
const legibleCandidatesFor = (rawBackground, labelColors) => {
	const background = rawBackground.toLowerCase();
	const key = [background, ...labelColors.map((hex) => hex.toLowerCase())].join("|");
	let pool = legiblePools.get(key);
	if (!pool) {
		const backgroundLuminance = require_color_utils.relativeLuminance(background);
		const labelLuminances = labelColors.map(require_color_utils.relativeLuminance);
		const onBackground = getCandidateGrid().filter((candidate) => require_perceptual_color.luminanceContrastRatio(candidate.luminance, backgroundLuminance) >= 3);
		const underLabels = onBackground.filter((candidate) => labelLuminances.some((labelLuminance) => require_perceptual_color.luminanceContrastRatio(candidate.luminance, labelLuminance) >= MIN_LABEL_CONTRAST));
		pool = underLabels.length > 0 ? underLabels : onBackground;
		legiblePools.set(key, pool);
	}
	return pool;
};
/**
* Build a tracker for a candidate pool, seeding each unused candidate's nearest distance against
* every color already in the palette.
*
* @param pool      - Candidates to track, in selection-priority order.
* @param palette   - Colors already placed.
* @param usedHexes - Hex values already placed; a used candidate's distance is never read.
* @return The tracker.
*/
const buildTracker = (pool, palette, usedHexes) => {
	const nearest = new Float64Array(pool.length).fill(1e400);
	for (let i = 0; i < pool.length; i++) {
		if (usedHexes.has(pool[i].hex)) continue;
		for (const color of palette) {
			const distance = require_perceptual_color.viewDistance(pool[i].views, color.views);
			if (distance < nearest[i]) nearest[i] = distance;
		}
	}
	return {
		pool,
		nearest
	};
};
/**
* Fold one newly placed color into a tracker's nearest distances.
*
* @param tracker    - Tracker to update.
* @param addedColor - Color just added to the palette.
* @param usedHexes  - Hex values already placed; a used candidate's distance is never read.
*/
const updateTracker = (tracker, addedColor, usedHexes) => {
	for (let i = 0; i < tracker.pool.length; i++) {
		if (usedHexes.has(tracker.pool[i].hex)) continue;
		const distance = require_perceptual_color.viewDistance(tracker.pool[i].views, addedColor.views);
		if (distance < tracker.nearest[i]) tracker.nearest[i] = distance;
	}
};
/**
* Pick the next color: the best-ranked unused candidate that clears `PREFERRED_SEPARATION` from
* every earlier color; otherwise the farthest candidate.
*
* @param tracker   - Tracker to read.
* @param usedHexes - Hex values already placed; a used candidate is never picked.
* @param anchorHue - Hue to walk the wheel from, or null to rank by distance.
* @return The picked candidate, or null if every candidate in the pool is used.
*/
const pickNext = (tracker, usedHexes, anchorHue) => {
	let farthestIndex = -1;
	let farthestDistance = -1e400;
	let preferredIndex = -1;
	let preferredRank = 1e400;
	for (let i = 0; i < tracker.pool.length; i++) {
		if (usedHexes.has(tracker.pool[i].hex)) continue;
		const distance = tracker.nearest[i];
		if (distance > farthestDistance) {
			farthestDistance = distance;
			farthestIndex = i;
		}
		if (distance >= 12) {
			const candidateRank = rank(tracker.pool[i], distance, anchorHue);
			if (candidateRank < preferredRank || candidateRank === preferredRank && distance > tracker.nearest[preferredIndex]) {
				preferredRank = candidateRank;
				preferredIndex = i;
			}
		}
	}
	const index = preferredIndex === -1 ? farthestIndex : preferredIndex;
	return index === -1 ? null : tracker.pool[index];
};
const generators = /* @__PURE__ */ new Map();
const MAX_CACHED_GENERATORS = 32;
/**
* Build the series palette: the seeds, then colors that stay apart from every earlier color in
* normal vision and under deuteranopia and protanopia.
*
* @param seeds       - Resolved hex palette slots, in slot order.
* @param background  - Resolved hex chart background.
* @param labelColors - Resolved hex label colors that may be drawn on a fill; each generated color reaches `MIN_LABEL_CONTRAST` with one of them.
* @return The color at a palette index.
*/
const createPaletteGenerator = (seeds, background, labelColors = []) => {
	const normalizedSeeds = seeds.map((hex) => hex.toLowerCase());
	const normalizedBackground = background.toLowerCase();
	const normalizedLabels = labelColors.map((hex) => hex.toLowerCase());
	const key = `${normalizedSeeds.join(",")}|${normalizedBackground}|${normalizedLabels.join(",")}`;
	let colorAt = generators.get(key);
	if (!colorAt) {
		if (generators.size >= MAX_CACHED_GENERATORS) generators.delete(generators.keys().next().value);
		colorAt = buildPaletteGenerator(normalizedSeeds, normalizedBackground, normalizedLabels);
		generators.set(key, colorAt);
	}
	return colorAt;
};
const buildPaletteGenerator = (normalizedSeeds, background, labelColors) => {
	const palette = normalizedSeeds.map((hex) => toCandidate(hex));
	const usedHexes = new Set(normalizedSeeds);
	const anchorHue = palette.length > 0 ? palette[0].hue : null;
	let legibleTracker = null;
	let legibleExhausted = false;
	let gridTracker = null;
	let gridExhausted = false;
	let placedBeforeExhaustion = 0;
	let repeatCount = 0;
	const nextColor = () => {
		const walkHue = (palette.length - normalizedSeeds.length) % 2 === 1 ? anchorHue : null;
		if (!legibleExhausted) {
			legibleTracker ??= buildTracker(legibleCandidatesFor(background, labelColors), palette, usedHexes);
			const picked = pickNext(legibleTracker, usedHexes, walkHue);
			if (picked) return picked;
			legibleExhausted = true;
		}
		if (!gridExhausted) {
			gridTracker ??= buildTracker(getCandidateGrid(), palette, usedHexes);
			const picked = pickNext(gridTracker, usedHexes, walkHue);
			if (picked) return picked;
			gridExhausted = true;
			placedBeforeExhaustion = palette.length;
		}
		const repeated = palette[repeatCount % placedBeforeExhaustion];
		repeatCount++;
		return repeated;
	};
	return (index) => {
		if (index < palette.length) return palette[index].hex;
		while (palette.length <= index) {
			const next = nextColor();
			usedHexes.add(next.hex);
			palette.push(next);
			if (legibleTracker && !legibleExhausted) updateTracker(legibleTracker, next, usedHexes);
			if (gridTracker && !gridExhausted) updateTracker(gridTracker, next, usedHexes);
		}
		return palette[index].hex;
	};
};
exports.MIN_LABEL_CONTRAST = MIN_LABEL_CONTRAST;
exports.createPaletteGenerator = createPaletteGenerator;

//# sourceMappingURL=palette-generator.cjs.map