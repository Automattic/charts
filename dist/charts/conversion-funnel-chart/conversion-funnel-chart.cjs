const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _visx_tooltip = require("@visx/tooltip");
let _wordpress_i18n = require("@wordpress/i18n");
let _wordpress_ui = require("@wordpress/ui");
let clsx = require("clsx");
let react = require("react");
const require_bounded_tooltip = require("../../components/tooltip/private/bounded-tooltip.cjs");
const require_use_element_size = require("../../hooks/use-element-size.cjs");
const require_use_prefers_reduced_motion = require("../../hooks/use-prefers-reduced-motion.cjs");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_chart_scope_context = require("../../providers/chart-scope/chart-scope-context.cjs");
const require_use_chart_id = require("../../providers/chart-context/hooks/use-chart-id.cjs");
const require_use_chart_registration = require("../../providers/chart-context/hooks/use-chart-registration.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_catalog_pointers = require("../../providers/chart-context/private/catalog-pointers.cjs");
const require_use_standalone_scope_class = require("../../providers/chart-scope/use-standalone-scope-class.cjs");
const require_format_metric_value = require("../../utils/format-metric-value.cjs");
const require_format_percentage = require("../../utils/format-percentage.cjs");
const require_conversion_funnel_chart_module = require("./conversion-funnel-chart.module.scss.cjs");
const require_use_funnel_selection = require("./private/use-funnel-selection.cjs");
const require_use_roving_step_focus = require("./private/use-roving-step-focus.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/conversion-funnel-chart/conversion-funnel-chart.tsx
/** Chart height (px) below which the funnel tightens its gaps so the bars keep their room. */
const SHORT_CHART_HEIGHT = 180;
const formatStepCount = (count) => (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n._n)("%s item", "%s items", count, "jetpack-charts"), require_format_metric_value.formatMetricValue(count));
const getDefaultTooltipContent = (step) => ({
	value: step.count === void 0 ? void 0 : formatStepCount(step.count),
	rows: [{
		label: (0, _wordpress_i18n.__)("Conversion rate", "jetpack-charts"),
		value: require_format_percentage.formatPercentage(step.rate)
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
	const chartId = require_use_chart_id.useChartId(providedChartId);
	const { getElementStyles, isColorPaletteResolved } = require_use_global_charts_context.useGlobalChartsContext();
	const chartRef = (0, react.useRef)(null);
	const isPointerFocusRef = (0, react.useRef)(false);
	const [scopeNode, setScopeNode] = (0, react.useState)(null);
	const tooltipId = (0, react.useId)();
	const { tooltipData, tooltipLeft, tooltipTop, tooltipOpen, showTooltip, hideTooltip } = (0, _visx_tooltip.useTooltip)();
	const { selectedStepId, selectStep, clearSelection, getStepState } = require_use_funnel_selection.useFunnelSelection(hideTooltip);
	const stepIds = (0, react.useMemo)(() => steps?.map((step) => step.id) ?? [], [steps]);
	const { getTabIndex, setStepElement, handleStepFocus, handleNavigationKey } = require_use_roving_step_focus.useRovingStepFocus(stepIds, selectedStepId);
	const standaloneScopeClass = require_use_standalone_scope_class.useStandaloneScopeClass();
	const [measureChartRef, , chartHeight] = require_use_element_size.useElementSize();
	const gap = chartHeight > 0 && chartHeight < SHORT_CHART_HEIGHT ? "sm" : "xl";
	const setChartRef = (0, react.useCallback)((node) => {
		chartRef.current = node;
		setScopeNode(node);
		measureChartRef(node);
	}, [measureChartRef]);
	const selectStepAt = (0, react.useCallback)((step, x, y) => {
		selectStep(step.id);
		const bounds = chartRef.current?.getBoundingClientRect();
		if (bounds) showTooltip({
			tooltipData: step,
			tooltipLeft: x - bounds.left,
			tooltipTop: y - bounds.top - 10
		});
	}, [selectStep, showTooltip]);
	const selectStepAtElement = (0, react.useCallback)((step, element) => {
		const rect = element.getBoundingClientRect();
		selectStepAt(step, rect.left + rect.width / 2, rect.top);
	}, [selectStepAt]);
	const stepHandlers = (0, react.useMemo)(() => {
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
	const handleStepsBlur = (0, react.useCallback)((event) => {
		if (!event.currentTarget.contains(event.relatedTarget) && document.hasFocus()) {
			isPointerFocusRef.current = false;
			clearSelection();
		}
	}, [clearSelection]);
	const resolvedHeight = height ?? style?.height ?? "100%";
	const { color: barColor } = getElementStyles ? getElementStyles({ index: 0 }) : { color: "#000000" };
	const isPositiveChange = changeIndicator?.startsWith("+");
	const changeColor = isPositiveChange ? require_catalog_pointers.CATALOG_POINTERS.trendUp : require_catalog_pointers.CATALOG_POINTERS.trendDown;
	const renderDefaultMainMetric = () => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
		className: require_conversion_funnel_chart_module["main-rate"],
		children: require_format_percentage.formatPercentage(mainRate)
	}), changeIndicator && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
		className: (0, clsx.default)(require_conversion_funnel_chart_module["change-indicator"], require_conversion_funnel_chart_module[isPositiveChange ? "change-indicator--positive" : "change-indicator--negative"]),
		children: changeIndicator
	})] });
	const renderDefaultTooltip = (step, content) => {
		const ids = getDefaultTooltipIds(tooltipId, content);
		return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
			direction: "column",
			gap: "xs",
			children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
				direction: "row",
				justify: "space-between",
				align: "baseline",
				gap: "sm",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: require_conversion_funnel_chart_module["tooltip-title"],
					children: step.label
				}), content.value && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					id: ids.value,
					className: require_conversion_funnel_chart_module["tooltip-value"],
					children: content.value
				})]
			}), content.rows?.map((row, index) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
				direction: "row",
				justify: "space-between",
				align: "baseline",
				gap: "sm",
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					id: ids.rows[index].label,
					className: require_conversion_funnel_chart_module["tooltip-label"],
					children: row.label
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					id: ids.rows[index].value,
					className: require_conversion_funnel_chart_module["tooltip-value"],
					children: row.value
				})]
			}, row.label))]
		});
	};
	const isDataValid = Boolean(steps && steps.length > 0);
	const chartMetadata = (0, react.useMemo)(() => ({
		mainRate,
		changeIndicator,
		stepsCount: steps?.length || 0
	}), [
		mainRate,
		changeIndicator,
		steps?.length
	]);
	require_use_chart_registration.useChartRegistration({
		chartId,
		legendItems: [],
		chartType: "conversion-funnel",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = require_use_prefers_reduced_motion.usePrefersReducedMotion();
	if (!isDataValid) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Stack, {
		direction: "column",
		align: "center",
		justify: "center",
		ref: setScopeNode,
		className: (0, clsx.default)("conversion-funnel-chart", require_conversion_funnel_chart_module["conversion-funnel-chart"], loading && require_conversion_funnel_chart_module["conversion-funnel-chart--loading"], className),
		style: {
			...style,
			height: resolvedHeight
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
			className: require_conversion_funnel_chart_module["empty-state"],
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
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
		direction: "column",
		gap,
		role: "group",
		"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Conversion funnel chart", "jetpack-charts"),
		ref: setChartRef,
		className: (0, clsx.default)("conversion-funnel-chart", require_conversion_funnel_chart_module["conversion-funnel-chart"], loading && require_conversion_funnel_chart_module["conversion-funnel-chart--loading"], className),
		style: {
			...style,
			height: resolvedHeight
		},
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(require_chart_scope_context.ChartScopeContext.Provider, {
			value: scopeNode,
			children: [renderMainMetric ? renderMainMetric({
				mainRate,
				changeIndicator,
				className: require_conversion_funnel_chart_module["main-metric"],
				changeColor
			}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Stack, {
				direction: "row",
				align: "baseline",
				gap: "sm",
				className: require_conversion_funnel_chart_module["main-metric"],
				children: renderDefaultMainMetric()
			}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Stack, {
				direction: "row",
				align: "flex-end",
				gap: "lg",
				role: "listbox",
				"aria-label": (0, _wordpress_i18n.__)("Funnel steps", "jetpack-charts"),
				"aria-orientation": "horizontal",
				onBlur: handleStepsBlur,
				className: require_conversion_funnel_chart_module["funnel-container"],
				children: steps.map((step, index) => {
					const barHeight = step.rate / maxRate * 100;
					const { isSelected, isBlurred } = getStepState(step.id);
					const handlers = stepHandlers.get(step.id);
					const isDescribedByTooltip = Boolean(tooltipContent && tooltipDescriptionIds) && tooltipStep?.id === step.id;
					return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
						direction: "column",
						className: (0, clsx.default)(require_conversion_funnel_chart_module["funnel-step"], isColorPaletteResolved && require_conversion_funnel_chart_module["funnel-step--animated"], isBlurred && require_conversion_funnel_chart_module["funnel-step--blurred"]),
						gap,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
							direction: "column",
							gap: "xs",
							className: require_conversion_funnel_chart_module["step-text"],
							"aria-hidden": "true",
							children: [renderStepLabel ? renderStepLabel({
								step,
								index,
								className: require_conversion_funnel_chart_module["step-label"]
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: require_conversion_funnel_chart_module["step-label"],
								children: step.label
							}), renderStepRate ? renderStepRate({
								step,
								index,
								className: require_conversion_funnel_chart_module["step-rate"]
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: require_conversion_funnel_chart_module["step-rate"],
								children: require_format_percentage.formatPercentage(step.rate)
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Stack, {
							direction: "column",
							justify: "flex-end",
							className: require_conversion_funnel_chart_module["bar-container"],
							ref: handlers?.ref,
							onPointerDown: handlers?.onPointerDown,
							onClick: handlers?.onClick,
							onKeyDown: handlers?.onKeyDown,
							onFocus: handlers?.onFocus,
							role: "option",
							tabIndex: getTabIndex(step.id),
							"aria-label": (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n.__)("%1$s, %2$s", "jetpack-charts"), step.label, require_format_percentage.formatPercentage(step.rate)),
							"aria-selected": isSelected,
							"aria-describedby": isDescribedByTooltip ? tooltipDescriptionIds : void 0,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: (0, clsx.default)(require_conversion_funnel_chart_module["funnel-bar"], { [require_conversion_funnel_chart_module["funnel-bar--animated"]]: animation && !loading && !prefersReducedMotion }),
								style: {
									height: `${barHeight}%`,
									backgroundColor: barColor
								}
							})
						})]
					}, step.id);
				})
			})]
		}), tooltipContent && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_bounded_tooltip.BoundedTooltip, {
			top: tooltipTop,
			left: tooltipLeft,
			className: standaloneScopeClass,
			style: tooltipStyle,
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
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
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConversionFunnelChartInternal, { ...props });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(ConversionFunnelChartInternal, { ...props }) });
};
ConversionFunnelChartWithProvider.displayName = "ConversionFunnelChart";
module.exports = ConversionFunnelChartWithProvider;

//# sourceMappingURL=conversion-funnel-chart.cjs.map