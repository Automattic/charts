let _visx_xychart = require("@visx/xychart");
let react = require("react");
const require_is_safari = require("../../../utils/is-safari.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/bar-chart/private/truncated-tick-component.tsx
/**
* Get the bandwidth of a scale
*
* @param scale - The scale to get the bandwidth of
* @return The bandwidth of the scale
*/
const getScaleBandwidth = (scale) => {
	return scale && "bandwidth" in scale ? scale.bandwidth() ?? 0 : 0;
};
/**
* Minimum width in pixels for tick labels when scale bandwidth is very small.
* Prevents labels from collapsing to unreadable widths on dense charts.
*
* Trade-off: When bandwidth is less than this minimum (e.g., many bars in a narrow chart),
* adjacent labels may overlap since each label uses this minimum width regardless of
* available space. This prioritizes label readability over preventing overlap.
*
* For very dense charts where overlap occurs, consider:
* - Using `numTicks` option to reduce the number of displayed labels
* - Using `tickFormat` to abbreviate label text
* - Increasing chart width or reducing data points
*/
const MIN_TICK_LABEL_WIDTH = 20;
/**
* A tick component that renders labels with text truncation (ellipsis) when they exceed
* the available bandwidth. Shows the full text on hover via native title attribute.
*
* Uses foreignObject to embed HTML within SVG, enabling CSS text-overflow: ellipsis.
* Inherits text styles from tickLabelProps passed by visx Axis component.
*
* Note: A minimum label width (MIN_TICK_LABEL_WIDTH) is enforced to keep labels readable.
* On very dense charts where bandwidth < 20px, this may cause label overlap.
* See MIN_TICK_LABEL_WIDTH documentation for mitigation strategies.
*
* @param props                - The props for the truncated tick component
* @param props.x              - The x position of the tick
* @param props.y              - The y position of the tick
* @param props.formattedValue - The formatted value of the tick
* @param props.axis           - The axis this tick belongs to
* @param props.textAnchor     - The text anchor of the tick
* @param props.fill           - The fill color of the tick
* @param props.dy             - The dy offset of the tick
*
* @return The truncated tick component
*/
const TruncatedTickComponent = ({ x, y, formattedValue, axis, textAnchor, fill, dy, ...textProps }) => {
	const { xScale, yScale } = (0, react.useContext)(_visx_xychart.DataContext) || {};
	const bandwidth = getScaleBandwidth(axis === "x" ? xScale : yScale);
	const maxWidth = Math.max(bandwidth, MIN_TICK_LABEL_WIDTH);
	let textAlign = "center";
	if (textAnchor === "start") textAlign = "left";
	else if (textAnchor === "end") textAlign = "right";
	else if (textAnchor === "middle") textAlign = "center";
	let xOffset = 0;
	if (textAlign === "center") xOffset = -maxWidth / 2;
	else if (textAlign === "right") xOffset = -maxWidth;
	const { fontSize, fontFamily, fontWeight, fontStyle, letterSpacing, opacity } = textProps;
	const textStyles = {
		/**
		* SVG <text> elements are vertically aligned to the baseline by default, but HTML <div> elements inside <foreignObject>
		* are positioned relative to the top-left corner. To visually align the tick label like SVG text,
		* we shift the div up by 100% of its height and adjust by twice the SVG dy value (from visx) to approximate original placement.
		*/
		transform: `translateY(calc(-100% + ${dy ?? "0"} * 2))`,
		...require_is_safari.isSafari() ? { position: "fixed" } : {},
		fontSize,
		fontFamily,
		fontWeight,
		fontStyle,
		letterSpacing,
		opacity,
		color: fill ?? "inherit",
		textAlign,
		width: maxWidth,
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		cursor: "default",
		pointerEvents: "auto"
	};
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("foreignObject", {
		x: x + xOffset,
		y,
		width: maxWidth,
		height: 0,
		overflow: "visible",
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			style: textStyles,
			title: formattedValue,
			children: formattedValue
		})
	});
};
/**
* Factory function to create a truncated tick component for a specific axis.
* Returns a component that can be passed to visx's tickComponent prop.
*
* @param axis - The axis this tick component is for ('x' or 'y')
* @return A tick component function compatible with visx's TickRendererProps
*/
const createTruncatedTickComponent = (axis) => (props) => {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(TruncatedTickComponent, {
		...props,
		axis
	});
};
/**
* Pre-created tick components for x and y axes.
* These functions are created once at module initialization and reused,
* avoiding repeated factory calls when configuring axes.
*/
const TruncatedXTickComponent = createTruncatedTickComponent("x");
const TruncatedYTickComponent = createTruncatedTickComponent("y");
exports.TruncatedTickComponent = TruncatedTickComponent;
exports.TruncatedXTickComponent = TruncatedXTickComponent;
exports.TruncatedYTickComponent = TruncatedYTickComponent;

//# sourceMappingURL=truncated-tick-component.cjs.map