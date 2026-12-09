const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _wordpress_i18n = require("@wordpress/i18n");
let _wordpress_ui = require("@wordpress/ui");
let clsx = require("clsx");
let react = require("react");
const require_is_safari = require("../../../utils/is-safari.cjs");
const require_line_chart_module = require("../line-chart.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
const isReact18 = react.version.startsWith("18.");
const CloseIcon = () => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
	width: "16",
	height: "16",
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	strokeWidth: "2",
	strokeLinecap: "round",
	strokeLinejoin: "round",
	"aria-hidden": "true",
	focusable: "false",
	children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", { d: "M6 6l12 12M18 6L6 18" })
});
const LineChartAnnotationLabelWithPopover = ({ title, subtitle, renderLabel, renderLabelPopover }) => {
	const popoverId = (0, react.useId)();
	const buttonRef = (0, react.useRef)(null);
	const popoverRef = (0, react.useRef)(null);
	const [isPositioned, setIsPositioned] = (0, react.useState)(false);
	const isBrowserSafari = require_is_safari.isSafari();
	(0, react.useEffect)(() => {
		const button = buttonRef.current;
		const popover = popoverRef.current;
		if (!button || !popover) return;
		const positionPopover = () => {
			if (!isBrowserSafari) {
				const buttonRect = button.getBoundingClientRect();
				popover.style.left = `${buttonRect.right}px`;
				popover.style.top = `${buttonRect.top}px`;
			}
			setIsPositioned(true);
		};
		popover.addEventListener("toggle", (e) => {
			if (e.newState === "open") positionPopover();
		});
		try {
			if (popover.matches(":popover-open")) positionPopover();
		} catch {}
	}, [isBrowserSafari]);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: require_line_chart_module["line-chart__annotation-label"],
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
			ref: buttonRef,
			...isReact18 ? { popovertarget: popoverId } : { popoverTarget: popoverId },
			className: require_line_chart_module["line-chart__annotation-label-trigger-button"],
			style: {
				width: `44px`,
				height: `44px`,
				transform: `translate(22px, 0)`
			},
			"aria-label": title || (0, _wordpress_i18n.__)("View details", "jetpack-charts"),
			children: renderLabel({
				title,
				subtitle
			})
		}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			ref: popoverRef,
			id: popoverId,
			popover: "auto",
			className: (0, clsx.default)(require_line_chart_module["line-chart__annotation-label-popover"], isPositioned && require_line_chart_module["line-chart__annotation-label-popover--visible"], isBrowserSafari && require_line_chart_module["line-chart__annotation-label-popover--safari"]),
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
				direction: "row",
				align: "flex-start",
				justify: "space-between",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: require_line_chart_module["line-chart__annotation-label-popover-content"],
					children: renderLabelPopover({
						title,
						subtitle
					})
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
					...isReact18 ? {
						popovertarget: popoverId,
						popovertargetaction: "hide"
					} : {
						popoverTarget: popoverId,
						popoverTargetAction: "hide"
					},
					className: require_line_chart_module["line-chart__annotation-label-popover-close-button"],
					"aria-label": (0, _wordpress_i18n.__)("Close", "jetpack-charts"),
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(CloseIcon, {})
				})]
			})
		})]
	});
};
module.exports = LineChartAnnotationLabelWithPopover;

//# sourceMappingURL=line-chart-annotation-label-popover.cjs.map