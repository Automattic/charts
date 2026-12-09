const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let clsx = require("clsx");
const require_use_standalone_scope_class = require("../../providers/chart-scope/use-standalone-scope-class.cjs");
const require_trend_indicator_module = require("./trend-indicator.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/components/trend-indicator/trend-indicator.tsx
const DIRECTION_LABELS = {
	up: "Increase",
	down: "Decrease",
	neutral: "No change"
};
const Icon = ({ direction }) => {
	if (direction === "neutral") return null;
	const isUp = direction === "up";
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
		className: require_trend_indicator_module["trend-indicator__icon"],
		viewBox: "0 0 16 16",
		fill: "none",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
			d: isUp ? "M8 13V3M4 7l4-4 4 4" : "M8 3v10M4 9l4 4 4-4",
			stroke: "currentColor",
			strokeWidth: "1.5",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		})
	});
};
/**
* TrendIndicator displays a directional trend with a value.
* Used to show percentage changes or growth metrics.
*
* @param {TrendIndicatorProps} props - Component props
* @return {JSX.Element} The rendered trend indicator
*/
function TrendIndicator({ direction, value, className, style, showIcon = true }) {
	const ariaLabel = `${DIRECTION_LABELS[direction]}: ${value}`;
	const standaloneScopeClass = require_use_standalone_scope_class.useStandaloneScopeClass();
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
		className: (0, clsx.default)(standaloneScopeClass, require_trend_indicator_module["trend-indicator"], require_trend_indicator_module[`trend-indicator--${direction}`], className),
		style,
		"aria-label": ariaLabel,
		children: [showIcon && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Icon, { direction }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: require_trend_indicator_module["trend-indicator__value"],
			children: value
		})]
	});
}
exports.TrendIndicator = TrendIndicator;

//# sourceMappingURL=trend-indicator.cjs.map