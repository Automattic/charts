const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _wordpress_ui = require("@wordpress/ui");
let clsx = require("clsx");
let react = require("react");
const require_center_module = require("./center.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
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
const Center = (0, react.forwardRef)(({ align = "center", justify = "center", className, ...props }, ref) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Stack, {
	ref,
	align,
	justify,
	className: (0, clsx.default)(require_center_module.center, className),
	...props
}));
Center.displayName = "Center";
exports.Center = Center;

//# sourceMappingURL=center.cjs.map