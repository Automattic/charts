let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/radial-wipe-animation/radial-wipe-animation.tsx
/**
* Renders a SVG mask that creates a radial wipe animation effect.
*
* @param {RadialWipeAnimationProps} props - Component props
* @return {JSX.Element} The rendered mask component
*/
function RadialWipeAnimation({ id, radius, innerRadius = 0, durationMs = 1e3, wipePercentage = 100, direction = "clockwise", startAngle = "-90deg" }) {
	const strokeWidth = (radius - innerRadius) * 2 + 1;
	const scaleY = direction === "clockwise" ? -1 : 1;
	const animationDuration = `${0 < wipePercentage && wipePercentage <= 100 ? durationMs * (100 / wipePercentage) : 0}ms`;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("mask", {
		id,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("circle", {
			cx: 0,
			cy: 0,
			r: radius,
			pathLength: "100",
			fill: "white",
			stroke: "black",
			strokeWidth,
			strokeDasharray: "100, 1000",
			strokeDashoffset: "0",
			style: { transform: `rotate(${startAngle}) scaleY(${scaleY})` },
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("animate", {
				attributeName: "stroke-dashoffset",
				from: "0",
				to: "100.1",
				dur: animationDuration,
				fill: "freeze",
				calcMode: "spline",
				keySplines: "0.42 0 0.58 1;0 0 1 1",
				keyTimes: `0;${wipePercentage / 100};1`
			})
		})
	});
}
module.exports = RadialWipeAnimation;

//# sourceMappingURL=radial-wipe-animation.cjs.map