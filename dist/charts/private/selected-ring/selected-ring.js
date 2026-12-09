import clsx from "clsx";
import selected_ring_module_default from "./selected-ring.module.scss.js";
import { jsx, jsxs } from "react/jsx-runtime";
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
	return /* @__PURE__ */ jsxs("g", {
		pointerEvents: "none",
		"aria-hidden": "true",
		children: [
			/* @__PURE__ */ jsx("clipPath", {
				id: clipId,
				children: side === "inside" ? /* @__PURE__ */ jsx("path", { d }) : /* @__PURE__ */ jsx("path", {
					d: `${EVERYWHERE} ${d}`,
					clipRule: "evenodd"
				})
			}),
			/* @__PURE__ */ jsx("path", {
				d,
				clipPath,
				className: clsx(selected_ring_module_default["selected-ring__far"], selected_ring_module_default[`selected-ring__${far}`])
			}),
			/* @__PURE__ */ jsx("path", {
				d,
				clipPath,
				className: clsx(selected_ring_module_default["selected-ring__edge"], selected_ring_module_default[`selected-ring__${edge}`])
			})
		]
	});
};
export { SelectedRing, toSvgId };

//# sourceMappingURL=selected-ring.js.map