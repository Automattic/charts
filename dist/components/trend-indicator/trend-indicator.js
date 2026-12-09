import clsx from "clsx";
import { useStandaloneScopeClass } from "../../providers/chart-scope/use-standalone-scope-class.js";
import trend_indicator_module_default from "./trend-indicator.module.scss.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/trend-indicator/trend-indicator.tsx
const DIRECTION_LABELS = {
	up: "Increase",
	down: "Decrease",
	neutral: "No change"
};
const Icon = ({ direction }) => {
	if (direction === "neutral") return null;
	const isUp = direction === "up";
	return /* @__PURE__ */ jsx("svg", {
		className: trend_indicator_module_default["trend-indicator__icon"],
		viewBox: "0 0 16 16",
		fill: "none",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("path", {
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
	const standaloneScopeClass = useStandaloneScopeClass();
	return /* @__PURE__ */ jsxs("span", {
		className: clsx(standaloneScopeClass, trend_indicator_module_default["trend-indicator"], trend_indicator_module_default[`trend-indicator--${direction}`], className),
		style,
		"aria-label": ariaLabel,
		children: [showIcon && /* @__PURE__ */ jsx(Icon, { direction }), /* @__PURE__ */ jsx("span", {
			className: trend_indicator_module_default["trend-indicator__value"],
			children: value
		})]
	});
}
export { TrendIndicator };

//# sourceMappingURL=trend-indicator.js.map