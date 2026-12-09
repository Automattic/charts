import { __toESM } from "../../_virtual/_rolldown/runtime.js";
import { Group } from "@visx/group";
import { arc, pie } from "@visx/shape";
import { color } from "@visx/vendor/d3-color";
import { __ } from "@wordpress/i18n";
import clsx from "clsx";
import { require_fast_deep_equal } from "../../vendor/fast-deep-equal/index.js";
import { useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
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
import { useGlobalChartsTheme } from "../../providers/chart-context/hooks/use-global-charts-theme.js";
import { CATALOG_POINTERS } from "../../providers/chart-context/private/catalog-pointers.js";
import { attachSubComponents } from "../../utils/create-composition.js";
import { createCssVariableResolver } from "../../utils/resolve-css-var.js";
import { resolveFontSize } from "../../utils/resolve-font-size.js";
import { getStringWidth } from "../../visx/text/index.js";
import { Center } from "../private/center/center.js";
import { ChartSVG } from "../private/chart-composition/chart-svg.js";
import { ChartHTML } from "../private/chart-composition/chart-html.js";
import { useChartChildren } from "../private/chart-composition/use-chart-children.js";
import { ChartInstanceContext } from "../private/chart-instance-context/chart-instance-context.js";
import { ChartLayout } from "../private/chart-layout/chart-layout.js";
import { pickLabelTextColor, resolveLabelRoles } from "../private/label-text-color.js";
import { orderArcsForNavigation } from "../private/pie-keyboard-navigation/order-arcs-for-navigation.js";
import { PieSelectionOutput } from "../private/pie-keyboard-navigation/pie-selection-output.js";
import { usePieKeyboardNavigation } from "../private/pie-keyboard-navigation/use-pie-keyboard-navigation.js";
import RadialWipeAnimation from "../private/radial-wipe-animation/radial-wipe-animation.js";
import { SelectedRing } from "../private/selected-ring/selected-ring.js";
import { getAllHiddenMessage } from "../private/svg-empty-state/get-all-hidden-message.js";
import { SvgEmptyState } from "../private/svg-empty-state/svg-empty-state.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import pie_chart_module_default from "./pie-chart.module.scss.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/charts/pie-chart/pie-chart.tsx
var import_fast_deep_equal = /* @__PURE__ */ __toESM(require_fast_deep_equal(), 1);
/**
* Default tooltip renderer for pie charts.
* Renders the default `label: value` tooltip content for the hovered segment.
*
* @param {PieChartRenderTooltipParams} params - The tooltip parameters containing the hovered data point
* @return {ReactNode} The rendered tooltip content
*/
const renderDefaultPieTooltip = ({ tooltipData }) => {
	return /* @__PURE__ */ jsx(LabelValueContent, { data: tooltipData });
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
	label: pie_chart_module_default["pie-chart__label-text--on-light"],
	"label-inverse": void 0,
	black: pie_chart_module_default["pie-chart__label-text--black"],
	white: pie_chart_module_default["pie-chart__label-text--white"]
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
	const providerTheme = useGlobalChartsTheme();
	const chartId = useChartId(providedChartId);
	const rootRef = useRef(null);
	const [labelRoles, setLabelRoles] = useState(null);
	const { getElementStyles, isSeriesVisible, isColorPaletteResolved } = useGlobalChartsContext();
	const { isValid, message } = validateData(data);
	useLayoutEffect(() => {
		if (!showLabels || !rootRef.current) return;
		const resolve = createCssVariableResolver(rootRef.current);
		const rawLabelBackground = resolve(CATALOG_POINTERS.labelBackground);
		const plateColor = rawLabelBackground ? color(rawLabelBackground) : null;
		const next = (rawLabelBackground ? !plateColor || plateColor.opacity > 0 : false) ? null : resolveLabelRoles(resolve);
		setLabelRoles((previous) => (0, import_fast_deep_equal.default)(previous, next) ? previous : next);
	}, [
		showLabels,
		className,
		isColorPaletteResolved,
		isValid
	]);
	const dataWithPercentages = useDataWithPercentages(data);
	const { visibleData, allSegmentsHidden, legendData } = useLegendVisibilityData({
		data: dataWithPercentages,
		chartId,
		isSeriesVisible
	});
	const legendOptions = useMemo(() => ({
		showValues: true,
		legendValueDisplay
	}), [legendValueDisplay]);
	const legendItems = useChartLegendItems(legendData, legendOptions);
	const { svgChildren, htmlChildren, legendChildren, otherChildren } = useChartChildren(children, "PieChart");
	const chartMetadata = useMemo(() => ({
		thickness,
		gapScale,
		cornerScale
	}), [
		thickness,
		gapScale,
		cornerScale
	]);
	useChartRegistration({
		chartId,
		legendItems,
		chartType: "pie",
		isDataValid: isValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = usePrefersReducedMotion();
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
	const arcs = pie({
		value: accessors.value,
		padAngle
	})(dataWithIndex);
	const navigationArcs = orderArcsForNavigation(arcs);
	const { chartRef, svgRef, selectedArc, getSegmentProps, getKeyboardTooltipAnchor, selectionOutputProps, chartProps } = usePieKeyboardNavigation({
		navigationArcs,
		withTooltips,
		tooltipOffsetX,
		tooltipOffsetY,
		legendValueDisplay
	});
	if (!isValid) return /* @__PURE__ */ jsx("div", {
		className: clsx("pie-chart", pie_chart_module_default["pie-chart"], className),
		children: /* @__PURE__ */ jsx("div", {
			className: pie_chart_module_default["error-message"],
			children: message
		})
	});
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
			chartType: "pie"
		},
		children: /* @__PURE__ */ jsx(ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren,
			gap,
			rootRef,
			className: clsx("pie-chart", pie_chart_module_default["pie-chart"], { [pie_chart_module_default["pie-chart--responsive"]]: !propWidth && !propHeight }, className),
			style: {
				width: propWidth || void 0,
				height: propHeight || void 0
			},
			trailingContent: /* @__PURE__ */ jsxs(Fragment$1, { children: [htmlChildren, otherChildren] }),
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
				const path = arc({
					innerRadius,
					outerRadius,
					cornerRadius
				});
				const svgLabelSmall = providerTheme.svgLabelSmall;
				const fontSize = resolveFontSize(svgLabelSmall?.fontSize) ?? 12;
				const renderLabel = (arcDatum, index) => {
					if (arcDatum.endAngle - arcDatum.startAngle < .25) return null;
					const [centroidX, centroidY] = path.centroid(arcDatum);
					const backgroundWidth = getStringWidth(arcDatum.data.label, {
						fontSize,
						fontFamily: svgLabelSmall?.fontFamily,
						fontWeight: svgLabelSmall?.fontWeight
					}) + 12;
					const backgroundHeight = fontSize + 12;
					return /* @__PURE__ */ jsxs("g", {
						"aria-hidden": "true",
						children: [/* @__PURE__ */ jsx("rect", {
							className: pie_chart_module_default["pie-chart__label-plate"],
							x: centroidX - backgroundWidth / 2,
							y: centroidY - backgroundHeight / 2,
							width: backgroundWidth,
							height: backgroundHeight,
							rx: 4,
							ry: 4,
							pointerEvents: "none"
						}), /* @__PURE__ */ jsx("text", {
							className: clsx(pie_chart_module_default["pie-chart__label-text"], LABEL_TEXT_MODIFIER[pickLabelTextColor(accessors.fill(arcDatum.data), labelRoles, "label-inverse")]),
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
				return /* @__PURE__ */ jsxs(Center, {
					ref: chartRef,
					className: pie_chart_module_default["pie-chart__plot"],
					...chartProps,
					"aria-label": ariaLabel ?? __("Pie chart", "jetpack-charts"),
					children: [/* @__PURE__ */ jsxs("svg", {
						ref: svgRef,
						viewBox: `0 0 ${width} ${height}`,
						preserveAspectRatio: "xMidYMid meet",
						width,
						height,
						children: [
							/* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsx(RadialWipeAnimation, {
								id: `radial-wipe-${chartId}`,
								radius: outerRadius,
								innerRadius
							}) }),
							/* @__PURE__ */ jsx(Group, {
								top: centerY,
								left: centerX,
								mask: wipeMask,
								children: allSegmentsHidden ? /* @__PURE__ */ jsx(SvgEmptyState, {
									x: 0,
									y: 0,
									width,
									height,
									children: getAllHiddenMessage(legendInteractive, "segments")
								}) : arcs.map((arcDatum, index) => /* @__PURE__ */ jsx("g", {
									...getSegmentProps(arcDatum.data, navigationArcs.indexOf(arcDatum)),
									children: /* @__PURE__ */ jsx("path", {
										d: path(arcDatum) || "",
										fill: accessors.fill(arcDatum.data)
									})
								}, `arc-${index}`))
							}),
							selectedArc && /* @__PURE__ */ jsx(Group, {
								top: centerY,
								left: centerX,
								children: /* @__PURE__ */ jsx(SelectedRing, {
									chartId,
									d: path(selectedArc) || "",
									side: "inside",
									testId: "pie-selected-ring"
								})
							}),
							!allSegmentsHidden && /* @__PURE__ */ jsxs(Group, {
								top: centerY,
								left: centerX,
								mask: wipeMask,
								children: [showLabels && arcs.map(renderLabel), svgChildren]
							})
						]
					}), /* @__PURE__ */ jsx(PieSelectionOutput, {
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
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(PieChartInternal, { ...props });
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(PieChartInternal, { ...props }) });
};
PieChartWithProvider.displayName = "PieChart";
const PieChart = attachSubComponents(PieChartWithProvider, {
	Legend,
	SVG: ChartSVG,
	HTML: ChartHTML
});
const PieChartResponsive = attachSubComponents(withResponsive(PieChartWithProvider, { derivesOwnHeight: true }), {
	Legend,
	SVG: ChartSVG,
	HTML: ChartHTML
});
export { PieChart as PieChartUnresponsive, PieChartResponsive as default };

//# sourceMappingURL=pie-chart.js.map