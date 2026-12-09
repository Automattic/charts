import { Stack } from "@wordpress/ui";
import clsx from "clsx";
import { forwardRef } from "react";
import center_module_default from "./center.module.scss.js";
import { jsx } from "react/jsx-runtime";
// src/charts/private/center/center.tsx
/**
* Centers its children on both axes and fills its parent.
*
* A thin wrapper around `Stack` with `align="center"` and `justify="center"`
* defaults (both overridable) plus `width: 100%; height: 100%`. Reads more
* honestly than a `Stack` with both axes centered, and lets call sites drop
* ad-hoc `*__centering` classes. Forwards its ref and spreads remaining props
* onto the underlying `Stack`.
*
* @param props - Stack props; `align`/`justify` default to `"center"`.
* @param ref   - Forwarded to the underlying element.
* @return The centered layout element.
*/
const Center = forwardRef(({ align = "center", justify = "center", className, ...props }, ref) => /* @__PURE__ */ jsx(Stack, {
	ref,
	align,
	justify,
	className: clsx(center_module_default.center, className),
	...props
}));
Center.displayName = "Center";
export { Center };

//# sourceMappingURL=center.js.map