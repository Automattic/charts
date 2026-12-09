const require_color_utils = require("../../../utils/color-utils.cjs");
// src/providers/chart-context/private/perceptual-color.ts
const DEUTERANOPIA = [
	.367322,
	.860646,
	-.227968,
	.280085,
	.672501,
	.047413,
	-.01182,
	.04294,
	.968881
];
const PROTANOPIA = [
	.152286,
	1.052583,
	-.204868,
	.114503,
	.786281,
	.099216,
	-.003882,
	-.048116,
	1.051998
];
const DEGREES = Math.PI / 180;
const toLinear = (channel) => channel <= .04045 ? channel / 12.92 : Math.pow((channel + .055) / 1.055, 2.4);
const fromLinear = (channel) => channel <= .0031308 ? 12.92 * channel : 1.055 * Math.pow(channel, 1 / 2.4) - .055;
/**
* The sRGB channels of a hex color.
*
* @param  hex - A six-digit hex color.
* @return Channels from 0 to 255.
* @throws {Error} if the hex string is malformed
*/
const hexToRgb = (hex) => {
	require_color_utils.validateHexColor(hex);
	const [r, g, b] = [
		1,
		3,
		5
	].map((start) => parseInt(hex.slice(start, start + 2), 16));
	return [
		r,
		g,
		b
	];
};
const hexToLinear = (hex) => hexToRgb(hex).map((channel) => toLinear(channel / 255));
const linearToHex = (linear) => "#" + linear.map((channel) => Math.round(Math.min(1, Math.max(0, fromLinear(channel))) * 255).toString(16).padStart(2, "0")).join("");
const simulate = (matrix, [r, g, b]) => [
	0,
	3,
	6
].map((row) => Math.min(1, Math.max(0, matrix[row] * r + matrix[row + 1] * g + matrix[row + 2] * b)));
const linearToLab = ([r, g, b]) => {
	const x = (.4124564 * r + .3575761 * g + .1804375 * b) / .95047;
	const y = .2126729 * r + .7151522 * g + .072175 * b;
	const z = (.0193339 * r + .119192 * g + .9503041 * b) / 1.08883;
	const f = (t) => t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116;
	return [
		116 * f(y) - 16,
		500 * (f(x) - f(y)),
		200 * (f(y) - f(z))
	];
};
/**
* CIEDE2000 color difference between two CIELAB colors.
*
* @param first  - First color in CIELAB.
* @param second - Second color in CIELAB.
* @return ΔE00; about 10 is where two chart categories stop being reliably distinguishable.
*/
const deltaE2000 = (first, second) => {
	const [l1, a1, b1] = first;
	const [l2, a2, b2] = second;
	const chromaMean = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2;
	const g = .5 * (1 - Math.sqrt(chromaMean ** 7 / (chromaMean ** 7 + 25 ** 7)));
	const a1p = a1 * (1 + g);
	const a2p = a2 * (1 + g);
	const c1p = Math.hypot(a1p, b1);
	const c2p = Math.hypot(a2p, b2);
	const hueOf = (a, b) => a === 0 && b === 0 ? 0 : (Math.atan2(b, a) / DEGREES + 360) % 360;
	const h1p = hueOf(a1p, b1);
	const h2p = hueOf(a2p, b2);
	const chromatic = c1p * c2p !== 0;
	let hueDelta = chromatic ? h2p - h1p : 0;
	if (hueDelta > 180) hueDelta -= 360;
	else if (hueDelta < -180) hueDelta += 360;
	const lightnessDelta = l2 - l1;
	const chromaDelta = c2p - c1p;
	const hueDifference = 2 * Math.sqrt(c1p * c2p) * Math.sin(hueDelta * DEGREES / 2);
	const lightnessMean = (l1 + l2) / 2;
	const chromaMeanPrime = (c1p + c2p) / 2;
	let hueMean = h1p + h2p;
	if (chromatic) {
		if (Math.abs(h1p - h2p) > 180) hueMean += hueMean < 360 ? 360 : -360;
		hueMean /= 2;
	}
	const t = 1 - .17 * Math.cos((hueMean - 30) * DEGREES) + .24 * Math.cos(2 * hueMean * DEGREES) + .32 * Math.cos((3 * hueMean + 6) * DEGREES) - .2 * Math.cos((4 * hueMean - 63) * DEGREES);
	const lightnessScale = 1 + .015 * (lightnessMean - 50) ** 2 / Math.sqrt(20 + (lightnessMean - 50) ** 2);
	const chromaScale = 1 + .045 * chromaMeanPrime;
	const hueScale = 1 + .015 * chromaMeanPrime * t;
	const rotation = -2 * Math.sqrt(chromaMeanPrime ** 7 / (chromaMeanPrime ** 7 + 25 ** 7)) * Math.sin(60 * Math.exp(-(((hueMean - 275) / 25) ** 2)) * DEGREES);
	const lightnessTerm = lightnessDelta / lightnessScale;
	const chromaTerm = chromaDelta / chromaScale;
	const hueTerm = hueDifference / hueScale;
	return Math.sqrt(lightnessTerm ** 2 + chromaTerm ** 2 + hueTerm ** 2 + rotation * chromaTerm * hueTerm);
};
/**
* A hex color in CIELAB as seen in normal vision, under deuteranopia and under protanopia.
*
* @param  hex - Six-digit hex color.
* @return The three views.
* @throws {Error} if hex string is malformed
*/
const hexToViews = (hex) => {
	const linear = hexToLinear(hex);
	return [
		linearToLab(linear),
		linearToLab(simulate(DEUTERANOPIA, linear)),
		linearToLab(simulate(PROTANOPIA, linear))
	];
};
/**
* The smallest ΔE00 between two colors across the three views.
*
* @param first  - First color's views.
* @param second - Second color's views.
* @return The distance in the view where the two are hardest to tell apart.
*/
const viewDistance = (first, second) => Math.min(deltaE2000(first[0], second[0]), deltaE2000(first[1], second[1]), deltaE2000(first[2], second[2]));
/**
* Convert an OKLCH color to sRGB hex.
*
* @param lightness - OKLab L, 0 to 1.
* @param chroma    - OKLCH C.
* @param hue       - Hue in degrees.
* @return Hex color, or null when the color is outside the sRGB gamut.
*/
const oklchToHex = (lightness, chroma, hue) => {
	const a = chroma * Math.cos(hue * DEGREES);
	const b = chroma * Math.sin(hue * DEGREES);
	const l = (lightness + .3963377774 * a + .2158037573 * b) ** 3;
	const m = (lightness - .1055613458 * a - .0638541728 * b) ** 3;
	const s = (lightness - .0894841775 * a - 1.291485548 * b) ** 3;
	const linear = [
		4.0767416621 * l - 3.3077633306 * m + .2309645873 * s,
		-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
		-.0041960863 * l - .7034186147 * m + 1.707614701 * s
	];
	if (linear.some((channel) => channel < -1e-4 || channel > 1.0001)) return null;
	return linearToHex(linear);
};
/**
* OKLCH chroma and hue of a hex color.
*
* @param  hex - Six-digit hex color.
* @return Chroma, and hue in degrees from 0 to 360.
* @throws {Error} if hex string is malformed
*/
const hexToOklch = (hex) => {
	const [r, g, b] = hexToLinear(hex);
	const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b);
	const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b);
	const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
	const a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s;
	const bAxis = .0259040371 * l + .7827717662 * m - .808675766 * s;
	return {
		chroma: Math.hypot(a, bAxis),
		hue: (Math.atan2(bAxis, a) / DEGREES + 360) % 360
	};
};
/**
* `foreground` over `background` at `weight`, left unrounded as CSS `color-mix` and alpha compositing leave it.
*
* A mix rounded to hex can land on the other side of a contrast threshold from the fill the browser paints.
*
* @param foreground - The color weighted by `weight`.
* @param background - The color it is mixed over.
* @param weight     - Share of `foreground`, from 0 to 1.
* @return The mixed channels.
*/
const blendRgb = (foreground, background, weight) => {
	const share = Math.min(1, Math.max(0, weight));
	const [r, g, b] = foreground.map((channel, i) => background[i] + (channel - background[i]) * share);
	return [
		r,
		g,
		b
	];
};
/**
* WCAG relative luminance of unrounded sRGB channels.
*
* @param rgb - Channels from 0 to 255.
* @return Relative luminance from 0 to 1.
*/
const rgbLuminance = (rgb) => {
	const [r, g, b] = rgb.map((channel) => toLinear(channel / 255));
	return .2126 * r + .7152 * g + .0722 * b;
};
/**
* WCAG contrast ratio between two relative luminances.
*
* @param first  - First relative luminance.
* @param second - Second relative luminance.
* @return Ratio from 1 to 21.
*/
const luminanceContrastRatio = (first, second) => (Math.max(first, second) + .05) / (Math.min(first, second) + .05);
/**
* WCAG contrast ratio between two hex colors.
*
* @param  first  - First hex color.
* @param  second - Second hex color.
* @return Ratio from 1 to 21.
* @throws {Error} if either hex string is malformed
*/
const contrastRatio = (first, second) => luminanceContrastRatio(require_color_utils.relativeLuminance(first), require_color_utils.relativeLuminance(second));
exports.blendRgb = blendRgb;
exports.contrastRatio = contrastRatio;
exports.deltaE2000 = deltaE2000;
exports.hexToOklch = hexToOklch;
exports.hexToRgb = hexToRgb;
exports.hexToViews = hexToViews;
exports.luminanceContrastRatio = luminanceContrastRatio;
exports.oklchToHex = oklchToHex;
exports.rgbLuminance = rgbLuminance;
exports.viewDistance = viewDistance;

//# sourceMappingURL=perceptual-color.cjs.map