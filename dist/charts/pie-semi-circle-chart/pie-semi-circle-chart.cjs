const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _visx_group = require("@visx/group");
let _visx_shape = require("@visx/shape");
let _visx_text = require("@visx/text");
let _wordpress_i18n = require("@wordpress/i18n");
let clsx = require("clsx");
let react = require("react");
const require_legend = require("../../components/legend/legend.cjs");
const require_use_chart_legend_items = require("../../components/legend/hooks/use-chart-legend-items.cjs");
const require_label_value_content = require("../../components/tooltip/private/label-value-content.cjs");
const require_use_data_with_percentages = require("../../hooks/use-data-with-percentages.cjs");
const require_use_legend_visibility_data = require("../../hooks/use-legend-visibility-data.cjs");
const require_use_prefers_reduced_motion = require("../../hooks/use-prefers-reduced-motion.cjs");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_use_chart_id = require("../../providers/chart-context/hooks/use-chart-id.cjs");
const require_use_chart_registration = require("../../providers/chart-context/hooks/use-chart-registration.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_create_composition = require("../../utils/create-composition.cjs");
const require_center = require("../private/center/center.cjs");
const require_chart_svg = require("../private/chart-composition/chart-svg.cjs");
const require_chart_html = require("../private/chart-composition/chart-html.cjs");
const require_use_chart_children = require("../private/chart-composition/use-chart-children.cjs");
const require_chart_instance_context = require("../private/chart-instance-context/chart-instance-context.cjs");
const require_chart_layout = require("../private/chart-layout/chart-layout.cjs");
const require_order_arcs_for_navigation = require("../private/pie-keyboard-navigation/order-arcs-for-navigation.cjs");
const require_pie_selection_output = require("../private/pie-keyboard-navigation/pie-selection-output.cjs");
const require_use_pie_keyboard_navigation = require("../private/pie-keyboard-navigation/use-pie-keyboard-navigation.cjs");
const require_radial_wipe_animation = require("../private/radial-wipe-animation/radial-wipe-animation.cjs");
const require_selected_ring = require("../private/selected-ring/selected-ring.cjs");
const require_get_all_hidden_message = require("../private/svg-empty-state/get-all-hidden-message.cjs");
const require_svg_empty_state = require("../private/svg-empty-state/svg-empty-state.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_pie_semi_circle_chart_module = require("./pie-semi-circle-chart.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/pie-semi-circle-chart/pie-semi-circle-chart.tsx
/**
* Default tooltip renderer for semi-circle pie charts.
* Renders the default `label: value` tooltip content for the hovered segment.
*
* @param {PieSemiCircleChartRenderTooltipParams} params - The tooltip parameters containing the hovered data point
* @return {ReactNode} The rendered tooltip content
*/
const renderDefaultPieSemiCircleTooltip = ({ tooltipData }) => {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_label_value_content.LabelValueContent, { data: tooltipData });
};
const PAD_ANGLE = .03;
const DEFAULT_WIDTH = 400;
/**
* Validates the semi-circle pie chart data
* @param data - The data to validate
* @return Object containing validation result and error message
*/
const validateData = (data) => {
	if (!data.length) return {
		isValid: false,
		message: "No data available"
	};
	if (data.some((item) => item.value < 0)) return {
		isValid: false,
		message: "Invalid data: Negative values are not allowed"
	};
	if (data.reduce((sum, item) => sum + item.value, 0) <= 0) return {
		isValid: false,
		message: "Invalid data: Total value must be greater than 0"
	};
	return {
		isValid: true,
		message: ""
	};
};
const PieSemiCircleChartInternal = ({ data, chartId: providedChartId, width: propWidth, height: propHeight, thickness = .4, clockwise = true, withTooltips = false, showLegend = false, legend = {}, legendValueDisplay = "percentage", label, animation, note, className, children, tooltipOffsetX = 0, tooltipOffsetY = -15, renderTooltip = renderDefaultPieSemiCircleTooltip, ariaLabel, gap = "md" }) => {
	const legendInteractive = legend.interactive ?? false;
	const legendPosition = legend.position ?? "bottom";
	const chartId = require_use_chart_id.useChartId(providedChartId);
	const { isValid, message } = validateData(data);
	const { getElementStyles, isSeriesVisible } = require_use_global_charts_context.useGlobalChartsContext();
	const dataWithPercentages = require_use_data_with_percentages.useDataWithPercentages(data);
	const { visibleData, allSegmentsHidden, legendData } = require_use_legend_visibility_data.useLegendVisibilityData({
		data: dataWithPercentages,
		chartId,
		isSeriesVisible
	});
	const accessors = (0, react.useMemo)(() => ({
		value: (d) => d.value,
		sort: (a, b) => b.value - a.value,
		fill: (d) => getElementStyles({
			data: d,
			index: d.index
		}).color
	}), [getElementStyles]);
	const legendOptions = (0, react.useMemo)(() => ({
		showValues: true,
		legendValueDisplay
	}), [legendValueDisplay]);
	const legendItems = require_use_chart_legend_items.useChartLegendItems(legendData, legendOptions);
	const { svgChildren, htmlChildren, legendChildren, otherChildren } = require_use_chart_children.useChartChildren(children, "PieSemiCircleChart");
	const chartMetadata = (0, react.useMemo)(() => ({
		thickness,
		clockwise
	}), [thickness, clockwise]);
	require_use_chart_registration.useChartRegistration({
		chartId,
		legendItems,
		chartType: "pie-semi-circle",
		isDataValid: isValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = require_use_prefers_reduced_motion.usePrefersReducedMotion();
	const wipeMask = animation && !prefersReducedMotion ? `url(#radial-wipe-${chartId})` : null;
	const effectiveWidth = propWidth || DEFAULT_WIDTH;
	const dataWithIndex = visibleData.map((d) => {
		const originalIndex = data.findIndex((item) => item.label === d.label);
		return {
			...d,
			index: originalIndex >= 0 ? originalIndex : 0
		};
	});
	const startAngle = clockwise ? -Math.PI / 2 : Math.PI / 2;
	const endAngle = clockwise ? Math.PI / 2 : -Math.PI / 2;
	const arcs = (0, _visx_shape.pie)({
		value: accessors.value,
		sort: accessors.sort,
		padAngle: PAD_ANGLE,
		startAngle,
		endAngle
	})(dataWithIndex);
	const navigationArcs = require_order_arcs_for_navigation.orderArcsForNavigation(arcs);
	const { chartRef, svgRef, selectedArc, getSegmentProps, getKeyboardTooltipAnchor, selectionOutputProps, chartProps } = require_use_pie_keyboard_navigation.usePieKeyboardNavigation({
		navigationArcs,
		withTooltips,
		tooltipOffsetX,
		tooltipOffsetY,
		legendValueDisplay
	});
	if (!isValid) {
		const errorWidth = propHeight ? Math.min(propWidth || propHeight * 2, propHeight * 2) : effectiveWidth;
		const errorHeight = errorWidth / 2;
		return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			className: (0, clsx.default)("pie-semi-circle-chart", require_pie_semi_circle_chart_module["pie-semi-circle-chart"], className),
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
				width: errorWidth,
				height: errorHeight,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("text", {
					x: "50%",
					y: "50%",
					textAnchor: "middle",
					className: require_pie_semi_circle_chart_module.error,
					children: message
				})
			})
		});
	}
	const legendElement = showLegend && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_legend.Legend, {
		orientation: legend.orientation ?? "horizontal",
		position: legendPosition,
		alignment: legend.alignment ?? "center",
		labelStyles: legend.labelStyles,
		itemClassName: legend.itemClassName,
		itemStyles: legend.itemStyles,
		shapeStyles: legend.shapeStyles,
		shape: legend.shape ?? "circle",
		chartId,
		interactive: legendInteractive
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_instance_context.ChartInstanceContext.Provider, {
		value: {
			chartId,
			legendItems,
			chartType: "pie-semi-circle"
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_layout.ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren,
			gap,
			className: (0, clsx.default)("pie-semi-circle-chart", require_pie_semi_circle_chart_module["pie-semi-circle-chart"], { [require_pie_semi_circle_chart_module["pie-semi-circle-chart--responsive"]]: !propWidth && !propHeight }, className),
			style: {
				width: propWidth || void 0,
				height: propHeight || void 0
			},
			trailingContent: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [htmlChildren, otherChildren] }),
			children: ({ contentWidth, contentHeight }) => {
				const availableWidth = contentWidth > 0 ? contentWidth : effectiveWidth;
				const availableHeight = contentHeight > 0 ? contentHeight : propHeight || effectiveWidth / 2;
				const width = Math.min(availableWidth, availableHeight * 2);
				const height = width / 2;
				const radius = height;
				const innerRadius = radius * (1 - thickness);
				const path = (0, _visx_shape.arc)({
					innerRadius,
					outerRadius: radius,
					cornerRadius: 3
				});
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(require_center.Center, {
					ref: chartRef,
					className: require_pie_semi_circle_chart_module["pie-semi-circle-chart__plot"],
					...chartProps,
					"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Semi-circle chart", "jetpack-charts"),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
						ref: svgRef,
						width,
						height,
						viewBox: `0 0 ${width} ${height}`,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_radial_wipe_animation, {
								id: `radial-wipe-${chartId}`,
								radius,
								innerRadius,
								startAngle: "-180deg",
								wipePercentage: 50
							}) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_group.Group, {
								top: height,
								left: width / 2,
								mask: wipeMask,
								children: allSegmentsHidden ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_svg_empty_state.SvgEmptyState, {
									x: 0,
									y: -radius / 2,
									width,
									height,
									children: require_get_all_hidden_message.getAllHiddenMessage(legendInteractive, "segments")
								}) : arcs.map((arcDatum) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
									...getSegmentProps(arcDatum.data, navigationArcs.indexOf(arcDatum)),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
										d: path(arcDatum) || "",
										fill: accessors.fill(arcDatum.data)
									})
								}, arcDatum.data.label))
							}),
							selectedArc && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_group.Group, {
								top: height,
								left: width / 2,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_selected_ring.SelectedRing, {
									chartId,
									d: path(selectedArc) || "",
									side: "inside",
									testId: "pie-selected-ring"
								})
							}),
							!allSegmentsHidden && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_visx_group.Group, {
								top: height,
								left: width / 2,
								mask: wipeMask,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_visx_group.Group, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_text.Text, {
									textAnchor: "middle",
									verticalAnchor: "start",
									y: -40,
									className: require_pie_semi_circle_chart_module.label,
									children: label
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_text.Text, {
									textAnchor: "middle",
									verticalAnchor: "start",
									y: -20,
									className: require_pie_semi_circle_chart_module.note,
									children: note
								})] }), svgChildren]
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_pie_selection_output.PieSelectionOutput, {
						...selectionOutputProps,
						keyboardTooltipAnchor: selectedArc && getKeyboardTooltipAnchor(width / 2, height, path.centroid(selectedArc)),
						renderTooltip
					})]
				});
			}
		})
	});
};
const PieSemiCircleChartWithProvider = (props) => {
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PieSemiCircleChartInternal, { ...props });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PieSemiCircleChartInternal, { ...props }) });
};
PieSemiCircleChartWithProvider.displayName = "PieSemiCircleChart";
const PieSemiCircleChart = require_create_composition.attachSubComponents(PieSemiCircleChartWithProvider, {
	Legend: require_legend.Legend,
	SVG: require_chart_svg.ChartSVG,
	HTML: require_chart_html.ChartHTML
});
const PieSemiCircleChartResponsive = require_create_composition.attachSubComponents(require_with_responsive.withResponsive(PieSemiCircleChartWithProvider, { derivesOwnHeight: true }), {
	Legend: require_legend.Legend,
	SVG: require_chart_svg.ChartSVG,
	HTML: require_chart_html.ChartHTML
});
exports.PieSemiCircleChartUnresponsive = PieSemiCircleChart;
exports.default = PieSemiCircleChartResponsive;

//# sourceMappingURL=pie-semi-circle-chart.cjs.map