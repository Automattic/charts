let _visx_vendor_d3_color = require("@visx/vendor/d3-color");
const require_color_utils = require("../../../utils/color-utils.cjs");
// src/providers/chart-context/private/resolve-opaque-hex.ts
const resolveOpaqueHex = (pointer, resolve) => {
	const raw = resolve(pointer);
	if (!raw || (0, _visx_vendor_d3_color.color)(raw)?.opacity !== 1) return null;
	const hex = require_color_utils.normalizeColorToHex(raw);
	return require_color_utils.isValidHexColor(hex) ? hex : null;
};
exports.resolveOpaqueHex = resolveOpaqueHex;

//# sourceMappingURL=resolve-opaque-hex.cjs.map