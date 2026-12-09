import { __ } from "@wordpress/i18n";
import { Stack, Text } from "@wordpress/ui";
import clsx from "clsx";
import { useContext } from "react";
import { useGlobalChartsTheme } from "../../../providers/chart-context/hooks/use-global-charts-theme.js";
import { warnOnce } from "../../../utils/warn-once.js";
import heatmap_chart_module_default from "../heatmap-chart.module.scss.js";
import { HeatmapContext } from "./heatmap-context.js";
import { isEmptyValue } from "./use-heatmap-colors.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/charts/heatmap-chart/private/heatmap-legend.tsx
const HeatmapLegend = ({ steps: requestedSteps, variant = "swatches", lessLabel, moreLabel }) => {
	const context = useContext(HeatmapContext);
	const { legend } = useGlobalChartsTheme();
	if (!context) return null;
	const { extent, fillVars } = context;
	const ownStepsIgnored = context.scale !== "linear" && requestedSteps !== void 0 && requestedSteps !== 5;
	if (ownStepsIgnored) warnOnce("heatmap:legendSteps", `steps is fixed under the ${context.scale} scale, where a cell paints on exactly 5 steps, so the legend keeps them.`);
	const steps = ownStepsIgnored ? 5 : requestedSteps ?? 5;
	const labelStyle = legend.labelStyles;
	const showsEmptyCell = isEmptyValue(0, extent);
	return /* @__PURE__ */ jsxs(Stack, {
		direction: "row",
		gap: "xs",
		align: "center",
		children: [
			/* @__PURE__ */ jsx(Text, {
				variant: "body-sm",
				className: heatmap_chart_module_default["heatmap-chart__legend-label"],
				style: labelStyle,
				children: lessLabel ?? __("Less", "jetpack-charts")
			}),
			/* @__PURE__ */ jsxs(Stack, {
				direction: "row",
				gap: variant === "bar" ? void 0 : "xs",
				"aria-hidden": "true",
				className: variant === "bar" ? heatmap_chart_module_default["heatmap-chart__legend-scale--bar"] : void 0,
				children: [showsEmptyCell && /* @__PURE__ */ jsx("span", { className: clsx(heatmap_chart_module_default["heatmap-chart__legend-swatch"], heatmap_chart_module_default["heatmap-chart__legend-swatch--empty"]) }), Array.from({ length: steps }, (_, index) => {
					const intensity = steps <= 1 ? 1 : index / (steps - 1);
					return /* @__PURE__ */ jsx("span", {
						className: heatmap_chart_module_default["heatmap-chart__legend-swatch"],
						style: {
							...fillVars,
							"--a8c-charts-heatmap-cell-intensity": intensity
						}
					}, index);
				})]
			}),
			/* @__PURE__ */ jsx(Text, {
				variant: "body-sm",
				className: heatmap_chart_module_default["heatmap-chart__legend-label"],
				style: labelStyle,
				children: moreLabel ?? __("More", "jetpack-charts")
			})
		]
	});
};
export { HeatmapLegend };

//# sourceMappingURL=heatmap-legend.js.map