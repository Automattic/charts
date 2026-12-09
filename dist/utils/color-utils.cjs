let _visx_vendor_d3_color = require("@visx/vendor/d3-color");
// src/utils/color-utils.ts
/**
* Check if a value is a valid 6-digit hex color
* @param hex - The value to check
* @return true if valid hex color format (e.g., '#ff0000')
*/
const isValidHexColor = (hex) => {
	return typeof hex === "string" && /^#[0-9a-fA-F]{6}$/.test(hex);
};
/**
* Validate hex color format, throwing descriptive errors if invalid
* @param  hex - The hex color string to validate
* @throws {Error} if hex string is malformed
*/
const validateHexColor = (hex) => {
	if (isValidHexColor(hex)) return;
	if (typeof hex !== "string") throw new Error("Hex color must be a string");
	if (!hex.startsWith("#")) throw new Error("Hex color must start with #");
	if (hex.length !== 7) throw new Error("Hex color must be 7 characters long (e.g., #ff0000)");
	throw new Error("Hex color contains invalid characters. Only 0-9, a-f, A-F are allowed");
};
/**
* Convert hex color to rgba with specified opacity.
* This is genuinely reusable across chart components.
* @param  hex   - The hex color string (e.g., '#ff0000')
* @param  alpha - The opacity value. Values outside the [0, 1] range will be clamped by the underlying d3 color library.
* @return The rgba color string (e.g., 'rgba(255, 0, 0, 0.5)')
* @throws {Error} if hex string is malformed or alpha is not a valid number
*/
const hexToRgba = (hex, alpha) => {
	validateHexColor(hex);
	if (typeof alpha !== "number" || isNaN(alpha)) throw new Error("Alpha must be a number");
	return (0, _visx_vendor_d3_color.color)(hex).copy({ opacity: alpha }).formatRgb();
};
/**
* Weighted Euclidean distance between two HSL colors.
*
* @deprecated Not perceptual and blind to color vision deficiency, so charts no longer use it; it will be removed in a future major version.
* @param      hsl1 - first color in HSL format [h, s, l]
* @param      hsl2 - second color in HSL format [h, s, l]
* @return distance value (0-100+, lower means more similar)
*/
const getColorDistance = (hsl1, hsl2) => {
	const [h1, s1, l1] = hsl1;
	const [h2, s2, l2] = hsl2;
	let hueDiff = Math.abs(h1 - h2);
	hueDiff = Math.min(hueDiff, 360 - hueDiff);
	return Math.sqrt(Math.pow(hueDiff * 2, 2) + Math.pow((l1 - l2) * 1, 2) + Math.pow((s1 - s2) * .5, 2));
};
/**
* Parse an HSL string like 'hsl(120, 50%, 50%)' into an HSL tuple.
*
* @param hslString - HSL color string
* @return HSL tuple [h, s, l] or null if invalid
*/
const parseHslString = (hslString) => {
	const lower = hslString.toLowerCase().trim();
	if (!lower.startsWith("hsl(")) return null;
	const parsed = (0, _visx_vendor_d3_color.hsl)(lower);
	if (isNaN(parsed.h) && isNaN(parsed.s) && isNaN(parsed.l)) return null;
	return [
		isNaN(parsed.h) ? 0 : (parsed.h % 360 + 360) % 360,
		parsed.s * 100,
		parsed.l * 100
	];
};
/**
* Normalize any CSS color value to a hex color string.
* Handles hex, HSL, HSLA, RGB, RGBA, named CSS colors, and CSS variables.
*
* @param color      - Any CSS color value
* @param element    - Optional DOM element for resolving CSS variables
* @param resolveCss - Function to resolve CSS variables (injected for testability)
* @param _depth     - Internal recursion depth counter to prevent infinite loops
* @return hex color string, or the original value if conversion fails
*/
const normalizeColorToHex = (color, element, resolveCss, _depth = 0) => {
	if (!color || typeof color !== "string") return "";
	if (/^#[0-9a-fA-F]{6}$/.test(color)) return color;
	const trimmed = color.trim().toLowerCase();
	if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
		const r = trimmed[1];
		const g = trimmed[2];
		const b = trimmed[3];
		return `#${r}${r}${g}${g}${b}${b}`;
	}
	if (trimmed.startsWith("--") || trimmed.startsWith("var(")) {
		if (resolveCss) {
			const resolved = resolveCss(color, element);
			if (resolved && resolved !== color && _depth < 10) return normalizeColorToHex(resolved, element, resolveCss, _depth + 1);
		}
		return color;
	}
	if (trimmed.startsWith("hsl(") || trimmed.startsWith("hsla(") || trimmed.startsWith("rgb(") || trimmed.startsWith("rgba(")) {
		const parsed = (0, _visx_vendor_d3_color.color)(trimmed);
		if (parsed) return parsed.formatHex();
		return color;
	}
	const parsed = (0, _visx_vendor_d3_color.color)(trimmed);
	if (parsed) return parsed.formatHex();
	return color;
};
/**
* Lighten a hex color by blending it with white.
* Useful for creating color gradients or lighter variants.
*
* @param  hex   - Hex color string (e.g., '#98C8DF')
* @param  blend - Blend amount with white (0 = original color, 1 = white)
* @return Lightened hex color string (e.g., '#cce4ef')
* @throws {Error} if hex string is malformed
*/
const lightenHexColor = (hex, blend) => {
	validateHexColor(hex);
	const r = parseInt(hex.slice(1, 3), 16);
	const g = parseInt(hex.slice(3, 5), 16);
	const b = parseInt(hex.slice(5, 7), 16);
	const newR = Math.round(r + (255 - r) * blend);
	const newG = Math.round(g + (255 - g) * blend);
	const newB = Math.round(b + (255 - b) * blend);
	return `#${newR.toString(16).padStart(2, "0")}${newG.toString(16).padStart(2, "0")}${newB.toString(16).padStart(2, "0")}`;
};
/**
* Blend one hex color toward another, per-channel in sRGB.
*
* @param  fromHex - Starting hex color, returned when blend is 0
* @param  toHex   - Target hex color, returned when blend is 1
* @param  blend   - Amount toward toHex, clamped to [0, 1]
* @return Blended hex color string
* @throws {Error} if either hex string is malformed
*/
const mixHexColors = (fromHex, toHex, blend) => {
	validateHexColor(fromHex);
	validateHexColor(toHex);
	const amount = Math.min(1, Math.max(0, blend));
	const channel = (start, end) => Math.round(start + (end - start) * amount).toString(16).padStart(2, "0");
	return `#${channel(parseInt(fromHex.slice(1, 3), 16), parseInt(toHex.slice(1, 3), 16))}${channel(parseInt(fromHex.slice(3, 5), 16), parseInt(toHex.slice(3, 5), 16))}${channel(parseInt(fromHex.slice(5, 7), 16), parseInt(toHex.slice(5, 7), 16))}`;
};
/**
* WCAG relative luminance of a hex color (0 = black, 1 = white).
*
* @param  hex - Hex color string (e.g., '#98C8DF')
* @return Relative luminance in the range [0, 1]
* @throws {Error} if hex string is malformed
*/
const relativeLuminance = (hex) => {
	validateHexColor(hex);
	const toLinear = (value) => {
		const channel = value / 255;
		return channel <= .03928 ? channel / 12.92 : Math.pow((channel + .055) / 1.055, 2.4);
	};
	const r = toLinear(parseInt(hex.slice(1, 3), 16));
	const g = toLinear(parseInt(hex.slice(3, 5), 16));
	const b = toLinear(parseInt(hex.slice(5, 7), 16));
	return .2126 * r + .7152 * g + .0722 * b;
};
/**
* Whether light text reads better than dark text on the given background, using the W3C
* luminance threshold (0.179) that maximizes contrast against black vs white.
*
* @deprecated Assumes black and white text, so it ignores label role overrides and cannot guarantee AA; charts no longer use it, and it will be removed in a future major version.
* @param      backgroundHex - Hex background color
* @return true if light text should be used; false (dark text) for malformed colors
*/
const prefersLightText = (backgroundHex) => {
	if (!isValidHexColor(backgroundHex)) return false;
	return relativeLuminance(backgroundHex) <= .179;
};
exports.getColorDistance = getColorDistance;
exports.hexToRgba = hexToRgba;
exports.isValidHexColor = isValidHexColor;
exports.lightenHexColor = lightenHexColor;
exports.mixHexColors = mixHexColors;
exports.normalizeColorToHex = normalizeColorToHex;
exports.parseHslString = parseHslString;
exports.prefersLightText = prefersLightText;
exports.relativeLuminance = relativeLuminance;
exports.validateHexColor = validateHexColor;

//# sourceMappingURL=color-utils.cjs.map