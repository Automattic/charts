import { __ } from "@wordpress/i18n";
import { Stack } from "@wordpress/ui";
import clsx from "clsx";
import { useEffect, useId, useRef, useState, version } from "react";
import { isSafari } from "../../../utils/is-safari.js";
import line_chart_module_default from "../line-chart.module.scss.js";
import { jsx, jsxs } from "react/jsx-runtime";
const isReact18 = version.startsWith("18.");
const CloseIcon = () => /* @__PURE__ */ jsx("svg", {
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
	children: /* @__PURE__ */ jsx("path", { d: "M6 6l12 12M18 6L6 18" })
});
const LineChartAnnotationLabelWithPopover = ({ title, subtitle, renderLabel, renderLabelPopover }) => {
	const popoverId = useId();
	const buttonRef = useRef(null);
	const popoverRef = useRef(null);
	const [isPositioned, setIsPositioned] = useState(false);
	const isBrowserSafari = isSafari();
	useEffect(() => {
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
	return /* @__PURE__ */ jsxs("div", {
		className: line_chart_module_default["line-chart__annotation-label"],
		children: [/* @__PURE__ */ jsx("button", {
			ref: buttonRef,
			...isReact18 ? { popovertarget: popoverId } : { popoverTarget: popoverId },
			className: line_chart_module_default["line-chart__annotation-label-trigger-button"],
			style: {
				width: `44px`,
				height: `44px`,
				transform: `translate(22px, 0)`
			},
			"aria-label": title || __("View details", "jetpack-charts"),
			children: renderLabel({
				title,
				subtitle
			})
		}), /* @__PURE__ */ jsx("div", {
			ref: popoverRef,
			id: popoverId,
			popover: "auto",
			className: clsx(line_chart_module_default["line-chart__annotation-label-popover"], isPositioned && line_chart_module_default["line-chart__annotation-label-popover--visible"], isBrowserSafari && line_chart_module_default["line-chart__annotation-label-popover--safari"]),
			children: /* @__PURE__ */ jsxs(Stack, {
				direction: "row",
				align: "flex-start",
				justify: "space-between",
				children: [/* @__PURE__ */ jsx("div", {
					className: line_chart_module_default["line-chart__annotation-label-popover-content"],
					children: renderLabelPopover({
						title,
						subtitle
					})
				}), /* @__PURE__ */ jsx("button", {
					...isReact18 ? {
						popovertarget: popoverId,
						popovertargetaction: "hide"
					} : {
						popoverTarget: popoverId,
						popoverTargetAction: "hide"
					},
					className: line_chart_module_default["line-chart__annotation-label-popover-close-button"],
					"aria-label": __("Close", "jetpack-charts"),
					children: /* @__PURE__ */ jsx(CloseIcon, {})
				})]
			})
		})]
	});
};
export { LineChartAnnotationLabelWithPopover as default };

//# sourceMappingURL=line-chart-annotation-label-popover.js.map