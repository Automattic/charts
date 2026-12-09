import { useTooltip } from "@visx/tooltip";
import { __, _n, sprintf } from "@wordpress/i18n";
import { Stack } from "@wordpress/ui";
import clsx from "clsx";
import { useCallback, useContext, useId, useMemo, useRef, useState } from "react";
import { BoundedTooltip } from "../../components/tooltip/private/bounded-tooltip.js";
import { useElementSize } from "../../hooks/use-element-size.js";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion.js";
import { GlobalChartsContext, GlobalChartsProvider } from "../../providers/chart-context/global-charts-provider.js";
import { ChartScopeContext } from "../../providers/chart-scope/chart-scope-context.js";
import { useChartId } from "../../providers/chart-context/hooks/use-chart-id.js";
import { useChartRegistration } from "../../providers/chart-context/hooks/use-chart-registration.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { CATALOG_POINTERS } from "../../providers/chart-context/private/catalog-pointers.js";
import { useStandaloneScopeClass } from "../../providers/chart-scope/use-standalone-scope-class.js";
import { formatMetricValue } from "../../utils/format-metric-value.js";
import { formatPercentage } from "../../utils/format-percentage.js";
import conversion_funnel_chart_module_default from "./conversion-funnel-chart.module.scss.js";
import { useFunnelSelection } from "./private/use-funnel-selection.js";
import { useRovingStepFocus } from "./private/use-roving-step-focus.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
// src/charts/conversion-funnel-chart/conversion-funnel-chart.tsx
/** Chart height (px) below which the funnel tightens its gaps so the bars keep their room. */
const SHORT_CHART_HEIGHT = 180;
const formatStepCount = (count) => sprintf(_n("%s item", "%s items", count, "jetpack-charts"), formatMetricValue(count));
const getDefaultTooltipContent = (step) => ({
	value: step.count === void 0 ? void 0 : formatStepCount(step.count),
	rows: [{
		label: __("Conversion rate", "jetpack-charts"),
		value: formatPercentage(step.rate)
	}]
});
const getDefaultTooltipIds = (tooltipId, { rows = [] }) => ({
	value: `${tooltipId}-value`,
	rows: rows.map((_, index) => ({
		label: `${tooltipId}-row-${index}-label`,
		value: `${tooltipId}-row-${index}-value`
	}))
});
const getDefaultTooltipDescriptionIds = (tooltipId, content) => {
	const ids = getDefaultTooltipIds(tooltipId, content);
	return [...content.value ? [ids.value] : [], ...ids.rows.flatMap((row) => [row.label, row.value])].join(" ");
};
/**
* Internal ConversionFunnelChart component with chart registration
*
* @param props                   - Component props
* @param props.chartId           - Optional unique identifier for the chart
* @param props.mainRate          - Main conversion rate to highlight
* @param props.changeIndicator   - Change indicator (e.g., +2%, -1.5%)
* @param props.steps             - Array of funnel steps
* @param props.loading           - Whether the chart is in loading state
* @param props.animation         - Whether to show chart animation on initial render or not
* @param props.className         - Additional CSS class name
* @param props.ariaLabel         - Accessible name for the chart group
* @param props.height            - Height of the chart container. Falls back to style.height if set, otherwise defaults to "100%".
* @param props.style             - Custom styling
* @param props.renderStepLabel   - Custom render function for step labels
* @param props.renderStepRate    - Custom render function for step rates
* @param props.renderMainMetric  - Custom render function for the entire main metric section
* @param props.renderTooltip     - Custom render function for tooltip content
* @param props.tooltipStyle      - Inline styles merged over the tooltip box defaults
* @param props.getTooltipContent - What each step's tooltip shows, which screen readers also read
* @return JSX element representing the conversion funnel chart
*/
const ConversionFunnelChartInternal = ({ mainRate, changeIndicator, steps, loading = false, animation, className, ariaLabel, chartId: providedChartId, height, style, renderStepLabel, renderStepRate, renderMainMetric, renderTooltip, tooltipStyle, getTooltipContent = getDefaultTooltipContent }) => {
	const chartId = useChartId(providedChartId);
	const { getElementStyles, isColorPaletteResolved } = useGlobalChartsContext();
	const chartRef = useRef(null);
	const isPointerFocusRef = useRef(false);
	const [scopeNode, setScopeNode] = useState(null);
	const tooltipId = useId();
	const { tooltipData, tooltipLeft, tooltipTop, tooltipOpen, showTooltip, hideTooltip } = useTooltip();
	const { selectedStepId, selectStep, clearSelection, getStepState } = useFunnelSelection(hideTooltip);
	const stepIds = useMemo(() => steps?.map((step) => step.id) ?? [], [steps]);
	const { getTabIndex, setStepElement, handleStepFocus, handleNavigationKey } = useRovingStepFocus(stepIds, selectedStepId);
	const standaloneScopeClass = useStandaloneScopeClass();
	const [measureChartRef, , chartHeight] = useElementSize();
	const gap = chartHeight > 0 && chartHeight < SHORT_CHART_HEIGHT ? "sm" : "xl";
	const setChartRef = useCallback((node) => {
		chartRef.current = node;
		setScopeNode(node);
		measureChartRef(node);
	}, [measureChartRef]);
	const selectStepAt = useCallback((step, x, y) => {
		selectStep(step.id);
		const bounds = chartRef.current?.getBoundingClientRect();
		if (bounds) showTooltip({
			tooltipData: step,
			tooltipLeft: x - bounds.left,
			tooltipTop: y - bounds.top - 10
		});
	}, [selectStep, showTooltip]);
	const selectStepAtElement = useCallback((step, element) => {
		const rect = element.getBoundingClientRect();
		selectStepAt(step, rect.left + rect.width / 2, rect.top);
	}, [selectStepAt]);
	const stepHandlers = useMemo(() => {
		const handlers = /* @__PURE__ */ new Map();
		steps.forEach((step) => {
			const onPointerDown = () => {
				isPointerFocusRef.current = true;
			};
			const onClick = (event) => {
				isPointerFocusRef.current = false;
				selectStepAt(step, event.clientX, event.clientY);
			};
			const onFocus = (event) => {
				handleStepFocus(step.id);
				if (isPointerFocusRef.current) isPointerFocusRef.current = false;
				else if (step.id !== selectedStepId) selectStepAtElement(step, event.currentTarget);
			};
			const onKeyDown = (event) => {
				isPointerFocusRef.current = false;
				if (handleNavigationKey(step.id, event)) return;
				if (event.key === "Enter" || event.key === " ") {
					event.preventDefault();
					selectStepAtElement(step, event.currentTarget);
				} else if (event.key === "Escape" && selectedStepId !== null) {
					event.preventDefault();
					clearSelection();
				}
			};
			const ref = (element) => setStepElement(step.id, element);
			handlers.set(step.id, {
				onPointerDown,
				onClick,
				onKeyDown,
				onFocus,
				ref
			});
		});
		return handlers;
	}, [
		steps,
		selectedStepId,
		selectStepAt,
		selectStepAtElement,
		clearSelection,
		handleNavigationKey,
		handleStepFocus,
		setStepElement
	]);
	const handleStepsBlur = useCallback((event) => {
		if (!event.currentTarget.contains(event.relatedTarget) && document.hasFocus()) {
			isPointerFocusRef.current = false;
			clearSelection();
		}
	}, [clearSelection]);
	const resolvedHeight = height ?? style?.height ?? "100%";
	const { color: barColor } = getElementStyles ? getElementStyles({ index: 0 }) : { color: "#000000" };
	const isPositiveChange = changeIndicator?.startsWith("+");
	const changeColor = isPositiveChange ? CATALOG_POINTERS.trendUp : CATALOG_POINTERS.trendDown;
	const renderDefaultMainMetric = () => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("span", {
		className: conversion_funnel_chart_module_default["main-rate"],
		children: formatPercentage(mainRate)
	}), changeIndicator && /* @__PURE__ */ jsx("span", {
		className: clsx(conversion_funnel_chart_module_default["change-indicator"], conversion_funnel_chart_module_default[isPositiveChange ? "change-indicator--positive" : "change-indicator--negative"]),
		children: changeIndicator
	})] });
	const renderDefaultTooltip = (step, content) => {
		const ids = getDefaultTooltipIds(tooltipId, content);
		return /* @__PURE__ */ jsxs(Stack, {
			direction: "column",
			gap: "xs",
			children: [/* @__PURE__ */ jsxs(Stack, {
				direction: "row",
				justify: "space-between",
				align: "baseline",
				gap: "sm",
				children: [/* @__PURE__ */ jsx("span", {
					className: conversion_funnel_chart_module_default["tooltip-title"],
					children: step.label
				}), content.value && /* @__PURE__ */ jsx("span", {
					id: ids.value,
					className: conversion_funnel_chart_module_default["tooltip-value"],
					children: content.value
				})]
			}), content.rows?.map((row, index) => /* @__PURE__ */ jsxs(Stack, {
				direction: "row",
				justify: "space-between",
				align: "baseline",
				gap: "sm",
				children: [/* @__PURE__ */ jsx("span", {
					id: ids.rows[index].label,
					className: conversion_funnel_chart_module_default["tooltip-label"],
					children: row.label
				}), /* @__PURE__ */ jsx("span", {
					id: ids.rows[index].value,
					className: conversion_funnel_chart_module_default["tooltip-value"],
					children: row.value
				})]
			}, row.label))]
		});
	};
	const isDataValid = Boolean(steps && steps.length > 0);
	const chartMetadata = useMemo(() => ({
		mainRate,
		changeIndicator,
		stepsCount: steps?.length || 0
	}), [
		mainRate,
		changeIndicator,
		steps?.length
	]);
	useChartRegistration({
		chartId,
		legendItems: [],
		chartType: "conversion-funnel",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = usePrefersReducedMotion();
	if (!isDataValid) return /* @__PURE__ */ jsx(Stack, {
		direction: "column",
		align: "center",
		justify: "center",
		ref: setScopeNode,
		className: clsx("conversion-funnel-chart", conversion_funnel_chart_module_default["conversion-funnel-chart"], loading && conversion_funnel_chart_module_default["conversion-funnel-chart--loading"], className),
		style: {
			...style,
			height: resolvedHeight
		},
		children: /* @__PURE__ */ jsx("div", {
			className: conversion_funnel_chart_module_default["empty-state"],
			children: loading ? "Loading..." : "No data available"
		})
	});
	const maxRate = Math.max(...steps.map((step) => step.rate));
	const tooltipStep = tooltipOpen ? tooltipData : void 0;
	let tooltipContent = null;
	let tooltipDescriptionIds = "";
	if (tooltipStep) {
		const index = steps.findIndex((s) => s.id === tooltipStep.id);
		const content = getTooltipContent(tooltipStep, index);
		if (renderTooltip) {
			tooltipContent = renderTooltip({
				step: tooltipStep,
				index,
				content,
				top: tooltipTop,
				left: tooltipLeft
			});
			tooltipDescriptionIds = tooltipId;
		} else {
			tooltipContent = renderDefaultTooltip(tooltipStep, content);
			tooltipDescriptionIds = getDefaultTooltipDescriptionIds(tooltipId, content);
		}
	}
	return /* @__PURE__ */ jsxs(Stack, {
		direction: "column",
		gap,
		role: "group",
		"aria-label": ariaLabel ?? __("Conversion funnel chart", "jetpack-charts"),
		ref: setChartRef,
		className: clsx("conversion-funnel-chart", conversion_funnel_chart_module_default["conversion-funnel-chart"], loading && conversion_funnel_chart_module_default["conversion-funnel-chart--loading"], className),
		style: {
			...style,
			height: resolvedHeight
		},
		children: [/* @__PURE__ */ jsxs(ChartScopeContext.Provider, {
			value: scopeNode,
			children: [renderMainMetric ? renderMainMetric({
				mainRate,
				changeIndicator,
				className: conversion_funnel_chart_module_default["main-metric"],
				changeColor
			}) : /* @__PURE__ */ jsx(Stack, {
				direction: "row",
				align: "baseline",
				gap: "sm",
				className: conversion_funnel_chart_module_default["main-metric"],
				children: renderDefaultMainMetric()
			}), /* @__PURE__ */ jsx(Stack, {
				direction: "row",
				align: "flex-end",
				gap: "lg",
				role: "listbox",
				"aria-label": __("Funnel steps", "jetpack-charts"),
				"aria-orientation": "horizontal",
				onBlur: handleStepsBlur,
				className: conversion_funnel_chart_module_default["funnel-container"],
				children: steps.map((step, index) => {
					const barHeight = step.rate / maxRate * 100;
					const { isSelected, isBlurred } = getStepState(step.id);
					const handlers = stepHandlers.get(step.id);
					const isDescribedByTooltip = Boolean(tooltipContent && tooltipDescriptionIds) && tooltipStep?.id === step.id;
					return /* @__PURE__ */ jsxs(Stack, {
						direction: "column",
						className: clsx(conversion_funnel_chart_module_default["funnel-step"], isColorPaletteResolved && conversion_funnel_chart_module_default["funnel-step--animated"], isBlurred && conversion_funnel_chart_module_default["funnel-step--blurred"]),
						gap,
						children: [/* @__PURE__ */ jsxs(Stack, {
							direction: "column",
							gap: "xs",
							className: conversion_funnel_chart_module_default["step-text"],
							"aria-hidden": "true",
							children: [renderStepLabel ? renderStepLabel({
								step,
								index,
								className: conversion_funnel_chart_module_default["step-label"]
							}) : /* @__PURE__ */ jsx("span", {
								className: conversion_funnel_chart_module_default["step-label"],
								children: step.label
							}), renderStepRate ? renderStepRate({
								step,
								index,
								className: conversion_funnel_chart_module_default["step-rate"]
							}) : /* @__PURE__ */ jsx("span", {
								className: conversion_funnel_chart_module_default["step-rate"],
								children: formatPercentage(step.rate)
							})]
						}), /* @__PURE__ */ jsx(Stack, {
							direction: "column",
							justify: "flex-end",
							className: conversion_funnel_chart_module_default["bar-container"],
							ref: handlers?.ref,
							onPointerDown: handlers?.onPointerDown,
							onClick: handlers?.onClick,
							onKeyDown: handlers?.onKeyDown,
							onFocus: handlers?.onFocus,
							role: "option",
							tabIndex: getTabIndex(step.id),
							"aria-label": sprintf(__("%1$s, %2$s", "jetpack-charts"), step.label, formatPercentage(step.rate)),
							"aria-selected": isSelected,
							"aria-describedby": isDescribedByTooltip ? tooltipDescriptionIds : void 0,
							children: /* @__PURE__ */ jsx("div", {
								className: clsx(conversion_funnel_chart_module_default["funnel-bar"], { [conversion_funnel_chart_module_default["funnel-bar--animated"]]: animation && !loading && !prefersReducedMotion }),
								style: {
									height: `${barHeight}%`,
									backgroundColor: barColor
								}
							})
						})]
					}, step.id);
				})
			})]
		}), tooltipContent && /* @__PURE__ */ jsx(BoundedTooltip, {
			top: tooltipTop,
			left: tooltipLeft,
			className: standaloneScopeClass,
			style: tooltipStyle,
			children: /* @__PURE__ */ jsx("div", {
				id: tooltipId,
				"aria-hidden": "true",
				children: tooltipContent
			})
		})]
	});
};
/**
* ConversionFunnelChart component with provider wrapper
*
* @param props - Component props
* @return JSX element representing the conversion funnel chart
*/
const ConversionFunnelChartWithProvider = (props) => {
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(ConversionFunnelChartInternal, { ...props });
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(ConversionFunnelChartInternal, { ...props }) });
};
ConversionFunnelChartWithProvider.displayName = "ConversionFunnelChart";
export { ConversionFunnelChartWithProvider as default };

//# sourceMappingURL=conversion-funnel-chart.js.map