import deepmerge from "deepmerge";
// src/utils/merge-themes.ts
function mergeThemes(baseTheme, overrideTheme) {
	return deepmerge(baseTheme, overrideTheme, { arrayMerge: (_destinationArray, sourceArray) => sourceArray });
}
export { mergeThemes };

//# sourceMappingURL=merge-themes.js.map