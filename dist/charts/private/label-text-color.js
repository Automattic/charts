import { __toESM } from "../../_virtual/_rolldown/runtime.js";
import { color } from "@visx/vendor/d3-color";
import { require_fast_deep_equal } from "../../vendor/fast-deep-equal/index.js";
import { CATALOG_POINTERS } from "../../providers/chart-context/private/catalog-pointers.js";
import "../../providers/chart-context/private/palette-generator.js";
import { blendRgb, hexToRgb, luminanceContrastRatio, rgbLuminance } from "../../providers/chart-context/private/perceptual-color.js";
import { isValidHexColor, normalizeColorToHex } from "../../utils/color-utils.js";
// src/charts/private/label-text-color.ts
var import_fast_deep_equal = /* @__PURE__ */ __toESM(require_fast_deep_equal(), 1);
const resolveRole = (pointer, resolve) => {
	const raw = resolve(pointer);
	const parsed = raw ? color(raw) : null;
	if (!parsed) return {
		kind: "unreadable",
		raw
	};
	const { r, g, b } = parsed.opacity > 0 ? parsed.rgb() : {
		r: 0,
		g: 0,
		b: 0
	};
	return {
		kind: "color",
		rgb: [
			r,
			g,
			b
		],
		alpha: parsed.opacity
	};
};
/**
* Reads both label roles at the element the label text inherits from, so JS and CSS agree on what paints.
*
* @param resolve - A CSS variable resolver bound to that element.
* @return The resolved label roles.
*/
const resolveLabelRoles = (resolve) => ({
	label: resolveRole(CATALOG_POINTERS.label, resolve),
	labelInverse: resolveRole(CATALOG_POINTERS.labelInverse, resolve)
});
const roleContrast = (role, fill, fillLuminance) => {
	if (role.kind === "unreadable") return 0;
	return luminanceContrastRatio(fillLuminance, rgbLuminance(blendRgb(role.rgb, fill, role.alpha)));
};
/**
* Picks the label color for text drawn on a fill: the role that contrasts more, or black/white when neither reaches AA.
*
* Both roles set to one color is a host's choice to keep that color, so it never falls back.
*
* @param fill        - The fill the text sits on, as unrounded sRGB channels.
* @param roles       - The label roles resolved at the chart's element, or null before they are read.
* @param defaultRole - The role the chart's stylesheet paints when nothing can be decided.
* @return The color the label should paint with.
*/
const pickLabelTextColorForFill = (fill, roles, defaultRole) => {
	if (!roles || (0, import_fast_deep_equal.default)(roles.label, roles.labelInverse)) return defaultRole;
	const fillLuminance = rgbLuminance(fill);
	const labelContrast = roleContrast(roles.label, fill, fillLuminance);
	const inverseContrast = roleContrast(roles.labelInverse, fill, fillLuminance);
	if (Math.max(labelContrast, inverseContrast) >= 4.55) return labelContrast > inverseContrast ? "label" : "label-inverse";
	return luminanceContrastRatio(fillLuminance, 0) > luminanceContrastRatio(fillLuminance, 1) ? "black" : "white";
};
/**
* `pickLabelTextColorForFill` for a fill given as a color.
*
* @param fill        - The fill, in any color syntax `normalizeColorToHex` reads.
* @param roles       - The label roles resolved at the chart's element, or null before they are read.
* @param defaultRole - The role the chart's stylesheet paints when nothing can be decided.
* @return The color the label should paint with.
*/
const pickLabelTextColor = (fill, roles, defaultRole) => {
	const fillHex = normalizeColorToHex(fill);
	if (!isValidHexColor(fillHex)) return defaultRole;
	return pickLabelTextColorForFill(hexToRgb(fillHex), roles, defaultRole);
};
export { pickLabelTextColor, pickLabelTextColorForFill, resolveLabelRoles };

//# sourceMappingURL=label-text-color.js.map