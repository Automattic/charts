import { jsx } from "react/jsx-runtime";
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
	return /* @__PURE__ */ jsx("mask", {
		id,
		children: /* @__PURE__ */ jsx("circle", {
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
			children: /* @__PURE__ */ jsx("animate", {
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
export { RadialWipeAnimation as default };

//# sourceMappingURL=radial-wipe-animation.js.map