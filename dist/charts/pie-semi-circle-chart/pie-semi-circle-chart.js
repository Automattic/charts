import { Group } from "@visx/group";
import { arc, pie } from "@visx/shape";
import { Text } from "@visx/text";
import { __ } from "@wordpress/i18n";
import clsx from "clsx";
import { useContext, useMemo } from "react";
import { Legend } from "../../components/legend/legend.js";
import { useChartLegendItems } from "../../components/legend/hooks/use-chart-legend-items.js";
import { LabelValueContent } from "../../components/tooltip/private/label-value-content.js";
import { useDataWithPercentages } from "../../hooks/use-data-with-percentages.js";
import { useLegendVisibilityData } from "../../hooks/use-legend-visibility-data.js";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion.js";
import { GlobalChartsContext, GlobalChartsProvider } from "../../providers/chart-context/global-charts-provider.js";
import { useChartId } from "../../providers/chart-context/hooks/use-chart-id.js";
import { useChartRegistration } from "../../providers/chart-context/hooks/use-chart-registration.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { attachSubComponents } from "../../utils/create-composition.js";
import { Center } from "../private/center/center.js";
import { ChartSVG } from "../private/chart-composition/chart-svg.js";
import { ChartHTML } from "../private/chart-composition/chart-html.js";
import { useChartChildren } from "../private/chart-composition/use-chart-children.js";
import { ChartInstanceContext } from "../private/chart-instance-context/chart-instance-context.js";
import { ChartLayout } from "../private/chart-layout/chart-layout.js";
import { orderArcsForNavigation } from "../private/pie-keyboard-navigation/order-arcs-for-navigation.js";
import { PieSelectionOutput } from "../private/pie-keyboard-navigation/pie-selection-output.js";
import { usePieKeyboardNavigation } from "../private/pie-keyboard-navigation/use-pie-keyboard-navigation.js";
import RadialWipeAnimation from "../private/radial-wipe-animation/radial-wipe-animation.js";
import { SelectedRing } from "../private/selected-ring/selected-ring.js";
import { getAllHiddenMessage } from "../private/svg-empty-state/get-all-hidden-message.js";
import { SvgEmptyState } from "../private/svg-empty-state/svg-empty-state.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import pie_semi_circle_chart_module_default from "./pie-semi-circle-chart.module.scss.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/charts/pie-semi-circle-chart/pie-semi-circle-chart.tsx
/**
* Default tooltip renderer for semi-circle pie charts.
* Renders the default `label: value` tooltip content for the hovered segment.
*
* @param {PieSemiCircleChartRenderTooltipParams} params - The tooltip parameters containing the hovered data point
* @return {ReactNode} The rendered tooltip content
*/
const renderDefaultPieSemiCircleTooltip = ({ tooltipData }) => {
	return /* @__PURE__ */ jsx(LabelValueContent, { data: tooltipData });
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
	const chartId = useChartId(providedChartId);
	const { isValid, message } = validateData(data);
	const { getElementStyles, isSeriesVisible } = useGlobalChartsContext();
	const dataWithPercentages = useDataWithPercentages(data);
	const { visibleData, allSegmentsHidden, legendData } = useLegendVisibilityData({
		data: dataWithPercentages,
		chartId,
		isSeriesVisible
	});
	const accessors = useMemo(() => ({
		value: (d) => d.value,
		sort: (a, b) => b.value - a.value,
		fill: (d) => getElementStyles({
			data: d,
			index: d.index
		}).color
	}), [getElementStyles]);
	const legendOptions = useMemo(() => ({
		showValues: true,
		legendValueDisplay
	}), [legendValueDisplay]);
	const legendItems = useChartLegendItems(legendData, legendOptions);
	const { svgChildren, htmlChildren, legendChildren, otherChildren } = useChartChildren(children, "PieSemiCircleChart");
	const chartMetadata = useMemo(() => ({
		thickness,
		clockwise
	}), [thickness, clockwise]);
	useChartRegistration({
		chartId,
		legendItems,
		chartType: "pie-semi-circle",
		isDataValid: isValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = usePrefersReducedMotion();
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
	const arcs = pie({
		value: accessors.value,
		sort: accessors.sort,
		padAngle: PAD_ANGLE,
		startAngle,
		endAngle
	})(dataWithIndex);
	const navigationArcs = orderArcsForNavigation(arcs);
	const { chartRef, svgRef, selectedArc, getSegmentProps, getKeyboardTooltipAnchor, selectionOutputProps, chartProps } = usePieKeyboardNavigation({
		navigationArcs,
		withTooltips,
		tooltipOffsetX,
		tooltipOffsetY,
		legendValueDisplay
	});
	if (!isValid) {
		const errorWidth = propHeight ? Math.min(propWidth || propHeight * 2, propHeight * 2) : effectiveWidth;
		const errorHeight = errorWidth / 2;
		return /* @__PURE__ */ jsx("div", {
			className: clsx("pie-semi-circle-chart", pie_semi_circle_chart_module_default["pie-semi-circle-chart"], className),
			children: /* @__PURE__ */ jsx("svg", {
				width: errorWidth,
				height: errorHeight,
				children: /* @__PURE__ */ jsx("text", {
					x: "50%",
					y: "50%",
					textAnchor: "middle",
					className: pie_semi_circle_chart_module_default.error,
					children: message
				})
			})
		});
	}
	const legendElement = showLegend && /* @__PURE__ */ jsx(Legend, {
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
	return /* @__PURE__ */ jsx(ChartInstanceContext.Provider, {
		value: {
			chartId,
			legendItems,
			chartType: "pie-semi-circle"
		},
		children: /* @__PURE__ */ jsx(ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren,
			gap,
			className: clsx("pie-semi-circle-chart", pie_semi_circle_chart_module_default["pie-semi-circle-chart"], { [pie_semi_circle_chart_module_default["pie-semi-circle-chart--responsive"]]: !propWidth && !propHeight }, className),
			style: {
				width: propWidth || void 0,
				height: propHeight || void 0
			},
			trailingContent: /* @__PURE__ */ jsxs(Fragment$1, { children: [htmlChildren, otherChildren] }),
			children: ({ contentWidth, contentHeight }) => {
				const availableWidth = contentWidth > 0 ? contentWidth : effectiveWidth;
				const availableHeight = contentHeight > 0 ? contentHeight : propHeight || effectiveWidth / 2;
				const width = Math.min(availableWidth, availableHeight * 2);
				const height = width / 2;
				const radius = height;
				const innerRadius = radius * (1 - thickness);
				const path = arc({
					innerRadius,
					outerRadius: radius,
					cornerRadius: 3
				});
				return /* @__PURE__ */ jsxs(Center, {
					ref: chartRef,
					className: pie_semi_circle_chart_module_default["pie-semi-circle-chart__plot"],
					...chartProps,
					"aria-label": ariaLabel ?? __("Semi-circle chart", "jetpack-charts"),
					children: [/* @__PURE__ */ jsxs("svg", {
						ref: svgRef,
						width,
						height,
						viewBox: `0 0 ${width} ${height}`,
						children: [
							/* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx(RadialWipeAnimation, {
								id: `radial-wipe-${chartId}`,
								radius,
								innerRadius,
								startAngle: "-180deg",
								wipePercentage: 50
							}) }),
							/* @__PURE__ */ jsx(Group, {
								top: height,
								left: width / 2,
								mask: wipeMask,
								children: allSegmentsHidden ? /* @__PURE__ */ jsx(SvgEmptyState, {
									x: 0,
									y: -radius / 2,
									width,
									height,
									children: getAllHiddenMessage(legendInteractive, "segments")
								}) : arcs.map((arcDatum) => /* @__PURE__ */ jsx("g", {
									...getSegmentProps(arcDatum.data, navigationArcs.indexOf(arcDatum)),
									children: /* @__PURE__ */ jsx("path", {
										d: path(arcDatum) || "",
										fill: accessors.fill(arcDatum.data)
									})
								}, arcDatum.data.label))
							}),
							selectedArc && /* @__PURE__ */ jsx(Group, {
								top: height,
								left: width / 2,
								children: /* @__PURE__ */ jsx(SelectedRing, {
									chartId,
									d: path(selectedArc) || "",
									side: "inside",
									testId: "pie-selected-ring"
								})
							}),
							!allSegmentsHidden && /* @__PURE__ */ jsxs(Group, {
								top: height,
								left: width / 2,
								mask: wipeMask,
								children: [/* @__PURE__ */ jsxs(Group, { children: [/* @__PURE__ */ jsx(Text, {
									textAnchor: "middle",
									verticalAnchor: "start",
									y: -40,
									className: pie_semi_circle_chart_module_default.label,
									children: label
								}), /* @__PURE__ */ jsx(Text, {
									textAnchor: "middle",
									verticalAnchor: "start",
									y: -20,
									className: pie_semi_circle_chart_module_default.note,
									children: note
								})] }), svgChildren]
							})
						]
					}), /* @__PURE__ */ jsx(PieSelectionOutput, {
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
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(PieSemiCircleChartInternal, { ...props });
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(PieSemiCircleChartInternal, { ...props }) });
};
PieSemiCircleChartWithProvider.displayName = "PieSemiCircleChart";
const PieSemiCircleChart = attachSubComponents(PieSemiCircleChartWithProvider, {
	Legend,
	SVG: ChartSVG,
	HTML: ChartHTML
});
const PieSemiCircleChartResponsive = attachSubComponents(withResponsive(PieSemiCircleChartWithProvider, { derivesOwnHeight: true }), {
	Legend,
	SVG: ChartSVG,
	HTML: ChartHTML
});
export { PieSemiCircleChart as PieSemiCircleChartUnresponsive, PieSemiCircleChartResponsive as default };

//# sourceMappingURL=pie-semi-circle-chart.js.map