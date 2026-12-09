const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _visx_vendor_d3_color = require("@visx/vendor/d3-color");
const require_index = require("../../vendor/fast-deep-equal/index.cjs");
const require_catalog_pointers = require("../../providers/chart-context/private/catalog-pointers.cjs");
require("../../providers/chart-context/private/palette-generator.cjs");
const require_perceptual_color = require("../../providers/chart-context/private/perceptual-color.cjs");
const require_color_utils = require("../../utils/color-utils.cjs");
// src/charts/private/label-text-color.ts
var import_fast_deep_equal = /* @__PURE__ */ require_runtime.__toESM(require_index.default, 1);
const resolveRole = (pointer, resolve) => {
	const raw = resolve(pointer);
	const parsed = raw ? (0, _visx_vendor_d3_color.color)(raw) : null;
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
	label: resolveRole(require_catalog_pointers.CATALOG_POINTERS.label, resolve),
	labelInverse: resolveRole(require_catalog_pointers.CATALOG_POINTERS.labelInverse, resolve)
});
const roleContrast = (role, fill, fillLuminance) => {
	if (role.kind === "unreadable") return 0;
	return require_perceptual_color.luminanceContrastRatio(fillLuminance, require_perceptual_color.rgbLuminance(require_perceptual_color.blendRgb(role.rgb, fill, role.alpha)));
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
	const fillLuminance = require_perceptual_color.rgbLuminance(fill);
	const labelContrast = roleContrast(roles.label, fill, fillLuminance);
	const inverseContrast = roleContrast(roles.labelInverse, fill, fillLuminance);
	if (Math.max(labelContrast, inverseContrast) >= 4.55) return labelContrast > inverseContrast ? "label" : "label-inverse";
	return require_perceptual_color.luminanceContrastRatio(fillLuminance, 0) > require_perceptual_color.luminanceContrastRatio(fillLuminance, 1) ? "black" : "white";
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
	const fillHex = require_color_utils.normalizeColorToHex(fill);
	if (!require_color_utils.isValidHexColor(fillHex)) return defaultRole;
	return pickLabelTextColorForFill(require_perceptual_color.hexToRgb(fillHex), roles, defaultRole);
};
exports.pickLabelTextColor = pickLabelTextColor;
exports.pickLabelTextColorForFill = pickLabelTextColorForFill;
exports.resolveLabelRoles = resolveLabelRoles;

//# sourceMappingURL=label-text-color.cjs.map