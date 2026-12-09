let _visx_xychart = require("@visx/xychart");
let react = require("react");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/default-glyph/default-glyph.tsx
const DefaultGlyph = (props) => {
	const { theme } = (0, react.useContext)(_visx_xychart.DataContext) || {};
	props.position;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
		cx: props.x,
		cy: props.y,
		r: props.size,
		fill: props.color,
		stroke: theme?.backgroundColor,
		strokeWidth: 1.5,
		paintOrder: "fill",
		...props.glyphStyle
	});
};
exports.DefaultGlyph = DefaultGlyph;

//# sourceMappingURL=default-glyph.cjs.map