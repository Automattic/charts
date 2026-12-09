const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _visx_group = require("@visx/group");
let _visx_shape = require("@visx/shape");
let _visx_vendor_d3_color = require("@visx/vendor/d3-color");
let _wordpress_i18n = require("@wordpress/i18n");
let clsx = require("clsx");
const require_index = require("../../vendor/fast-deep-equal/index.cjs");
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
const require_use_global_charts_theme = require("../../providers/chart-context/hooks/use-global-charts-theme.cjs");
const require_catalog_pointers = require("../../providers/chart-context/private/catalog-pointers.cjs");
const require_create_composition = require("../../utils/create-composition.cjs");
const require_resolve_css_var = require("../../utils/resolve-css-var.cjs");
const require_resolve_font_size = require("../../utils/resolve-font-size.cjs");
const require_center = require("../private/center/center.cjs");
const require_chart_svg = require("../private/chart-composition/chart-svg.cjs");
const require_chart_html = require("../private/chart-composition/chart-html.cjs");
const require_use_chart_children = require("../private/chart-composition/use-chart-children.cjs");
const require_chart_instance_context = require("../private/chart-instance-context/chart-instance-context.cjs");
const require_chart_layout = require("../private/chart-layout/chart-layout.cjs");
const require_label_text_color = require("../private/label-text-color.cjs");
const require_order_arcs_for_navigation = require("../private/pie-keyboard-navigation/order-arcs-for-navigation.cjs");
const require_pie_selection_output = require("../private/pie-keyboard-navigation/pie-selection-output.cjs");
const require_use_pie_keyboard_navigation = require("../private/pie-keyboard-navigation/use-pie-keyboard-navigation.cjs");
const require_radial_wipe_animation = require("../private/radial-wipe-animation/radial-wipe-animation.cjs");
const require_selected_ring = require("../private/selected-ring/selected-ring.cjs");
const require_get_all_hidden_message = require("../private/svg-empty-state/get-all-hidden-message.cjs");
const require_svg_empty_state = require("../private/svg-empty-state/svg-empty-state.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_pie_chart_module = require("./pie-chart.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
let _visx_text = require("@visx/text");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/pie-chart/pie-chart.tsx
var import_fast_deep_equal = /* @__PURE__ */ require_runtime.__toESM(require_index.default, 1);
/**
* Default tooltip renderer for pie charts.
* Renders the default `label: value` tooltip content for the hovered segment.
*
* @param {PieChartRenderTooltipParams} params - The tooltip parameters containing the hovered data point
* @return {ReactNode} The rendered tooltip content
*/
const renderDefaultPieTooltip = ({ tooltipData }) => {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_label_value_content.LabelValueContent, { data: tooltipData });
};
/**
* Validates the pie chart data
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
const LABEL_TEXT_MODIFIER = {
	label: require_pie_chart_module["pie-chart__label-text--on-light"],
	"label-inverse": void 0,
	black: require_pie_chart_module["pie-chart__label-text--black"],
	white: require_pie_chart_module["pie-chart__label-text--white"]
};
/**
* Renders a pie or donut chart using the provided data.
*
* @param {PieChartProps} props - Component props
* @return {JSX.Element} The rendered chart component
*/
const PieChartInternal = ({ data, chartId: providedChartId, withTooltips = false, className, showLegend = false, legend = {}, width: propWidth, height: propHeight, size, animation, thickness = 1, padding = 0, gapScale = 0, cornerScale = 0, showLabels = true, legendValueDisplay = "percentage", children = null, tooltipOffsetX = 0, tooltipOffsetY = -15, renderTooltip = renderDefaultPieTooltip, ariaLabel, gap = "md" }) => {
	const legendInteractive = legend.interactive ?? false;
	const legendPosition = legend.position ?? "bottom";
	const providerTheme = require_use_global_charts_theme.useGlobalChartsTheme();
	const chartId = require_use_chart_id.useChartId(providedChartId);
	const rootRef = (0, react.useRef)(null);
	const [labelRoles, setLabelRoles] = (0, react.useState)(null);
	const { getElementStyles, isSeriesVisible, isColorPaletteResolved } = require_use_global_charts_context.useGlobalChartsContext();
	const { isValid, message } = validateData(data);
	(0, react.useLayoutEffect)(() => {
		if (!showLabels || !rootRef.current) return;
		const resolve = require_resolve_css_var.createCssVariableResolver(rootRef.current);
		const rawLabelBackground = resolve(require_catalog_pointers.CATALOG_POINTERS.labelBackground);
		const plateColor = rawLabelBackground ? (0, _visx_vendor_d3_color.color)(rawLabelBackground) : null;
		const next = (rawLabelBackground ? !plateColor || plateColor.opacity > 0 : false) ? null : require_label_text_color.resolveLabelRoles(resolve);
		setLabelRoles((previous) => (0, import_fast_deep_equal.default)(previous, next) ? previous : next);
	}, [
		showLabels,
		className,
		isColorPaletteResolved,
		isValid
	]);
	const dataWithPercentages = require_use_data_with_percentages.useDataWithPercentages(data);
	const { visibleData, allSegmentsHidden, legendData } = require_use_legend_visibility_data.useLegendVisibilityData({
		data: dataWithPercentages,
		chartId,
		isSeriesVisible
	});
	const legendOptions = (0, react.useMemo)(() => ({
		showValues: true,
		legendValueDisplay
	}), [legendValueDisplay]);
	const legendItems = require_use_chart_legend_items.useChartLegendItems(legendData, legendOptions);
	const { svgChildren, htmlChildren, legendChildren, otherChildren } = require_use_chart_children.useChartChildren(children, "PieChart");
	const chartMetadata = (0, react.useMemo)(() => ({
		thickness,
		gapScale,
		cornerScale
	}), [
		thickness,
		gapScale,
		cornerScale
	]);
	require_use_chart_registration.useChartRegistration({
		chartId,
		legendItems,
		chartType: "pie",
		isDataValid: isValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = require_use_prefers_reduced_motion.usePrefersReducedMotion();
	const wipeMask = animation && !prefersReducedMotion ? `url(#radial-wipe-${chartId})` : null;
	const padAngle = gapScale * (2 * Math.PI / data.length);
	const dataWithIndex = visibleData.map((d) => {
		const originalIndex = data.findIndex((item) => item.label === d.label);
		return {
			...d,
			index: originalIndex >= 0 ? originalIndex : 0
		};
	});
	const accessors = {
		value: (d) => d.value,
		fill: (d) => {
			return getElementStyles({
				data: d,
				index: d.index
			}).color;
		}
	};
	const arcs = (0, _visx_shape.pie)({
		value: accessors.value,
		padAngle
	})(dataWithIndex);
	const navigationArcs = require_order_arcs_for_navigation.orderArcsForNavigation(arcs);
	const { chartRef, svgRef, selectedArc, getSegmentProps, getKeyboardTooltipAnchor, selectionOutputProps, chartProps } = require_use_pie_keyboard_navigation.usePieKeyboardNavigation({
		navigationArcs,
		withTooltips,
		tooltipOffsetX,
		tooltipOffsetY,
		legendValueDisplay
	});
	if (!isValid) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: (0, clsx.default)("pie-chart", require_pie_chart_module["pie-chart"], className),
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			className: require_pie_chart_module["error-message"],
			children: message
		})
	});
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
			chartType: "pie"
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_layout.ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren,
			gap,
			rootRef,
			className: (0, clsx.default)("pie-chart", require_pie_chart_module["pie-chart"], { [require_pie_chart_module["pie-chart--responsive"]]: !propWidth && !propHeight }, className),
			style: {
				width: propWidth || void 0,
				height: propHeight || void 0
			},
			trailingContent: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [htmlChildren, otherChildren] }),
			children: ({ contentWidth, contentHeight }) => {
				const availableSize = Math.min(contentWidth > 0 ? contentWidth : 300, contentHeight > 0 ? contentHeight : 300);
				const actualSize = size ? Math.min(size, availableSize) : availableSize;
				const width = actualSize;
				const height = actualSize;
				const radius = Math.min(width, height) / 2;
				const centerX = width / 2;
				const centerY = height / 2;
				const outerRadius = radius - padding;
				const innerRadius = thickness === 0 ? 0 : outerRadius * (1 - thickness);
				const maxCornerRadius = (outerRadius - innerRadius) / 2;
				const cornerRadius = cornerScale ? Math.min(cornerScale * outerRadius, maxCornerRadius) : 0;
				const path = (0, _visx_shape.arc)({
					innerRadius,
					outerRadius,
					cornerRadius
				});
				const svgLabelSmall = providerTheme.svgLabelSmall;
				const fontSize = require_resolve_font_size.resolveFontSize(svgLabelSmall?.fontSize) ?? 12;
				const renderLabel = (arcDatum, index) => {
					if (arcDatum.endAngle - arcDatum.startAngle < .25) return null;
					const [centroidX, centroidY] = path.centroid(arcDatum);
					const backgroundWidth = (0, _visx_text.getStringWidth)(arcDatum.data.label, {
						fontSize,
						fontFamily: svgLabelSmall?.fontFamily,
						fontWeight: svgLabelSmall?.fontWeight
					}) + 12;
					const backgroundHeight = fontSize + 12;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("g", {
						"aria-hidden": "true",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("rect", {
							className: require_pie_chart_module["pie-chart__label-plate"],
							x: centroidX - backgroundWidth / 2,
							y: centroidY - backgroundHeight / 2,
							width: backgroundWidth,
							height: backgroundHeight,
							rx: 4,
							ry: 4,
							pointerEvents: "none"
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("text", {
							className: (0, clsx.default)(require_pie_chart_module["pie-chart__label-text"], LABEL_TEXT_MODIFIER[require_label_text_color.pickLabelTextColor(accessors.fill(arcDatum.data), labelRoles, "label-inverse")]),
							x: centroidX,
							y: centroidY,
							dy: ".33em",
							fontSize,
							textAnchor: "middle",
							pointerEvents: "none",
							children: arcDatum.data.label
						})]
					}, `label-${index}`);
				};
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(require_center.Center, {
					ref: chartRef,
					className: require_pie_chart_module["pie-chart__plot"],
					...chartProps,
					"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Pie chart", "jetpack-charts"),
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("svg", {
						ref: svgRef,
						viewBox: `0 0 ${width} ${height}`,
						preserveAspectRatio: "xMidYMid meet",
						width,
						height,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("defs", { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_radial_wipe_animation, {
								id: `radial-wipe-${chartId}`,
								radius: outerRadius,
								innerRadius
							}) }),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_group.Group, {
								top: centerY,
								left: centerX,
								mask: wipeMask,
								children: allSegmentsHidden ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_svg_empty_state.SvgEmptyState, {
									x: 0,
									y: 0,
									width,
									height,
									children: require_get_all_hidden_message.getAllHiddenMessage(legendInteractive, "segments")
								}) : arcs.map((arcDatum, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("g", {
									...getSegmentProps(arcDatum.data, navigationArcs.indexOf(arcDatum)),
									children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("path", {
										d: path(arcDatum) || "",
										fill: accessors.fill(arcDatum.data)
									})
								}, `arc-${index}`))
							}),
							selectedArc && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_group.Group, {
								top: centerY,
								left: centerX,
								children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_selected_ring.SelectedRing, {
									chartId,
									d: path(selectedArc) || "",
									side: "inside",
									testId: "pie-selected-ring"
								})
							}),
							!allSegmentsHidden && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_visx_group.Group, {
								top: centerY,
								left: centerX,
								mask: wipeMask,
								children: [showLabels && arcs.map(renderLabel), svgChildren]
							})
						]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_pie_selection_output.PieSelectionOutput, {
						...selectionOutputProps,
						keyboardTooltipAnchor: selectedArc && getKeyboardTooltipAnchor(centerX, centerY, path.centroid(selectedArc)),
						renderTooltip
					})]
				});
			}
		})
	});
};
const PieChartWithProvider = (props) => {
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PieChartInternal, { ...props });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(PieChartInternal, { ...props }) });
};
PieChartWithProvider.displayName = "PieChart";
const PieChart = require_create_composition.attachSubComponents(PieChartWithProvider, {
	Legend: require_legend.Legend,
	SVG: require_chart_svg.ChartSVG,
	HTML: require_chart_html.ChartHTML
});
const PieChartResponsive = require_create_composition.attachSubComponents(require_with_responsive.withResponsive(PieChartWithProvider, { derivesOwnHeight: true }), {
	Legend: require_legend.Legend,
	SVG: require_chart_svg.ChartSVG,
	HTML: require_chart_html.ChartHTML
});
exports.PieChartUnresponsive = PieChart;
exports.default = PieChartResponsive;

//# sourceMappingURL=pie-chart.cjs.map