let _visx_xychart = require("@visx/xychart");
let react = require("react");
// src/charts/line-chart/private/line-chart-glyph.tsx
const toNumber = (val) => {
	const num = typeof val === "number" ? val : parseFloat(val);
	return isNaN(num) ? void 0 : num;
};
const LineChartGlyph = ({ data, index, color, glyphStyle, renderGlyph, accessors, position }) => {
	const { xScale, yScale } = (0, react.useContext)(_visx_xychart.DataContext) || {};
	if (!xScale || !yScale) return null;
	const hasFiniteY = (datum) => {
		const scaledY = yScale(accessors.yAccessor(datum));
		return typeof scaledY === "number" && Number.isFinite(scaledY);
	};
	const point = position === "start" ? data.data.find(hasFiniteY) : data.data.findLast(hasFiniteY);
	if (!point) return null;
	const x = xScale(accessors.xAccessor(point));
	const y = yScale(accessors.yAccessor(point));
	if (typeof x !== "number" || typeof y !== "number" || !Number.isFinite(x) || !Number.isFinite(y)) return null;
	const size = Math.max(0, toNumber(glyphStyle?.radius) ?? 4);
	return renderGlyph({
		key: `${position}-glyph-${data.label}`,
		index,
		datum: point,
		color,
		size,
		x,
		y,
		glyphStyle,
		position
	});
};
module.exports = LineChartGlyph;

//# sourceMappingURL=line-chart-glyph.cjs.map