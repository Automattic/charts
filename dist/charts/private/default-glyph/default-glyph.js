import { DataContext } from "@visx/xychart";
import { useContext } from "react";
import { jsx } from "react/jsx-runtime";
// src/charts/private/default-glyph/default-glyph.tsx
const DefaultGlyph = (props) => {
	const { theme } = useContext(DataContext) || {};
	props.position;
	return /* @__PURE__ */ jsx("circle", {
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
export { DefaultGlyph };

//# sourceMappingURL=default-glyph.js.map