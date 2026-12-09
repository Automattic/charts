const require_runtime = require("../_virtual/_rolldown/runtime.cjs");
let deepmerge = require("deepmerge");
deepmerge = require_runtime.__toESM(deepmerge, 1);
// src/utils/merge-themes.ts
function mergeThemes(baseTheme, overrideTheme) {
	return (0, deepmerge.default)(baseTheme, overrideTheme, { arrayMerge: (_destinationArray, sourceArray) => sourceArray });
}
exports.mergeThemes = mergeThemes;

//# sourceMappingURL=merge-themes.cjs.map