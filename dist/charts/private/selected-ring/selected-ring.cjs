const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let clsx = require("clsx");
const require_selected_ring_module = require("./selected-ring.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/private/selected-ring/selected-ring.tsx
const TONES = {
	inside: ["contrast", "focus"],
	outside: ["focus", "contrast"]
};
const EVERYWHERE = "M-1e6 -1e6H1e6V1e6H-1e6Z";
/**
* Encodes `value` for an SVG id, losslessly so distinct chart ids never share a clip path.
*
* @param value - Any string.
* @return `value` with each character outside `[A-Za-z0-9-]` written as `_<hex code point>_`.
*/
const toSvgId = (value) => Array.from(value, (character) => /[A-Za-z0-9-]/.test(character) ? character : `_${character.codePointAt(0)?.toString(16)}_`).join("");
/**
* Marks a selected shape with a focus-colored ring and a contrast ring, so it reads against any fill.
*
* @param {SelectedRingProps} props - Component props
* @return {JSX.Element} The ring
*/
const SelectedRing = ({ chartId, d, side, testId }) => {
	const clipId = `selected-ring-clip-${toSvgId(chartId)}`;
	const clipPath = `url(#${clipId})`;
	const [far, edge] = TONES[side];
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
		pointerEvents: "none",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("clipPath", {
				id: clipId,
				children: side === "inside" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d }) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
					d: `${EVERYWHERE} ${d}`,
					clipRule: "evenodd"
				})
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d,
				clipPath,
				className: (0, clsx.default)(require_selected_ring_module["selected-ring__far"], require_selected_ring_module[`selected-ring__${far}`])
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
				d,
				clipPath,
				className: (0, clsx.default)(require_selected_ring_module["selected-ring__edge"], require_selected_ring_module[`selected-ring__${edge}`])
			})
		]
	});
};
exports.SelectedRing = SelectedRing;
exports.toSvgId = toSvgId;

//# sourceMappingURL=selected-ring.cjs.map