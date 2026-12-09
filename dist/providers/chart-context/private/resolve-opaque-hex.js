import { color } from "@visx/vendor/d3-color";
import { isValidHexColor, normalizeColorToHex } from "../../../utils/color-utils.js";
// src/providers/chart-context/private/resolve-opaque-hex.ts
const resolveOpaqueHex = (pointer, resolve) => {
	const raw = resolve(pointer);
	if (!raw || color(raw)?.opacity !== 1) return null;
	const hex = normalizeColorToHex(raw);
	return isValidHexColor(hex) ? hex : null;
};
export { resolveOpaqueHex };

//# sourceMappingURL=resolve-opaque-hex.js.map