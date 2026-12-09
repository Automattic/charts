let _visx_scale = require("@visx/scale");
// src/charts/bar-chart/private/band-scale.ts
/**
* Match the inner slot scale used by visx BarGroup.
* @param keys      - Visible primary series keys.
* @param bandwidth - Category band width.
* @param padding   - Padding between slots.
* @return The grouped bar scale.
*/
const createGroupScale = (keys, bandwidth, padding) => (0, _visx_scale.scaleBand)({
	domain: keys,
	range: [0, bandwidth],
	padding
});
exports.createGroupScale = createGroupScale;

//# sourceMappingURL=band-scale.cjs.map