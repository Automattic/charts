const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _wordpress_i18n = require("@wordpress/i18n");
let _wordpress_ui = require("@wordpress/ui");
let clsx = require("clsx");
let react = require("react");
const require_use_global_charts_theme = require("../../../providers/chart-context/hooks/use-global-charts-theme.cjs");
const require_warn_once = require("../../../utils/warn-once.cjs");
const require_heatmap_chart_module = require("../heatmap-chart.module.scss.cjs");
const require_heatmap_context = require("./heatmap-context.cjs");
const require_use_heatmap_colors = require("./use-heatmap-colors.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/heatmap-chart/private/heatmap-legend.tsx
const HeatmapLegend = ({ steps: requestedSteps, variant = "swatches", lessLabel, moreLabel }) => {
	const context = (0, react.useContext)(require_heatmap_context.HeatmapContext);
	const { legend } = require_use_global_charts_theme.useGlobalChartsTheme();
	if (!context) return null;
	const { extent, fillVars } = context;
	const ownStepsIgnored = context.scale !== "linear" && requestedSteps !== void 0 && requestedSteps !== 5;
	if (ownStepsIgnored) require_warn_once.warnOnce("heatmap:legendSteps", `steps is fixed under the ${context.scale} scale, where a cell paints on exactly 5 steps, so the legend keeps them.`);
	const steps = ownStepsIgnored ? 5 : requestedSteps ?? 5;
	const labelStyle = legend.labelStyles;
	const showsEmptyCell = require_use_heatmap_colors.isEmptyValue(0, extent);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
		direction: "row",
		gap: "xs",
		align: "center",
		children: [
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Text, {
				variant: "body-sm",
				className: require_heatmap_chart_module["heatmap-chart__legend-label"],
				style: labelStyle,
				children: lessLabel ?? (0, _wordpress_i18n.__)("Less", "jetpack-charts")
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
				direction: "row",
				gap: variant === "bar" ? void 0 : "xs",
				"aria-hidden": "true",
				className: variant === "bar" ? require_heatmap_chart_module["heatmap-chart__legend-scale--bar"] : void 0,
				children: [showsEmptyCell && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { className: (0, clsx.default)(require_heatmap_chart_module["heatmap-chart__legend-swatch"], require_heatmap_chart_module["heatmap-chart__legend-swatch--empty"]) }), Array.from({ length: steps }, (_, index) => {
					const intensity = steps <= 1 ? 1 : index / (steps - 1);
					return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: require_heatmap_chart_module["heatmap-chart__legend-swatch"],
						style: {
							...fillVars,
							"--a8c-charts-heatmap-cell-intensity": intensity
						}
					}, index);
				})]
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Text, {
				variant: "body-sm",
				className: require_heatmap_chart_module["heatmap-chart__legend-label"],
				style: labelStyle,
				children: moreLabel ?? (0, _wordpress_i18n.__)("More", "jetpack-charts")
			})
		]
	});
};
exports.HeatmapLegend = HeatmapLegend;

//# sourceMappingURL=heatmap-legend.cjs.map