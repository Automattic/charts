import { scaleBand } from "@visx/scale";
// src/charts/bar-chart/private/band-scale.ts
/**
* Match the inner slot scale used by visx BarGroup.
* @param keys      - Visible primary series keys.
* @param bandwidth - Category band width.
* @param padding   - Padding between slots.
* @return The grouped bar scale.
*/
const createGroupScale = (keys, bandwidth, padding) => scaleBand({
	domain: keys,
	range: [0, bandwidth],
	padding
});
export { createGroupScale };

//# sourceMappingURL=band-scale.js.map