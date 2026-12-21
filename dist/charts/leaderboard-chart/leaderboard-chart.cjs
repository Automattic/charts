const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _wordpress_i18n = require("@wordpress/i18n");
let _wordpress_icons = require("@wordpress/icons");
let _wordpress_ui = require("@wordpress/ui");
let clsx = require("clsx");
let react = require("react");
const require_legend = require("../../components/legend/legend.cjs");
const require_use_prefers_reduced_motion = require("../../hooks/use-prefers-reduced-motion.cjs");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_use_chart_id = require("../../providers/chart-context/hooks/use-chart-id.cjs");
const require_use_chart_registration = require("../../providers/chart-context/hooks/use-chart-registration.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_use_global_charts_theme = require("../../providers/chart-context/hooks/use-global-charts-theme.cjs");
const require_format_metric_value = require("../../utils/format-metric-value.cjs");
const require_create_composition = require("../../utils/create-composition.cjs");
const require_use_chart_children = require("../private/chart-composition/use-chart-children.cjs");
const require_chart_instance_context = require("../private/chart-instance-context/chart-instance-context.cjs");
const require_chart_layout = require("../private/chart-layout/chart-layout.cjs");
const require_get_all_hidden_message = require("../private/svg-empty-state/get-all-hidden-message.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_use_fitted_row_count = require("./hooks/use-fitted-row-count.cjs");
const require_use_leaderboard_legend_items = require("./hooks/use-leaderboard-legend-items.cjs");
const require_leaderboard_chart_module = require("./leaderboard-chart.module.scss.cjs");
const require_resolve_leaderboard_entries = require("./private/resolve-leaderboard-entries.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/leaderboard-chart/leaderboard-chart.tsx
/** CSS `order` of a row while rows are hidden: leading rows, the overflow row, pinned rows. */
const OVERFLOW_ROW_SLOT = {
	tail: true,
	position: 0
};
const OVERFLOW_ROW_KEY = "__leaderboard-overflow-row__";
/** Indexed by `Math.sign( delta ) + 1`, so [negative, neutral, positive]. */
const DELTA_TREND_CLASS = [
	"deltaValue--down",
	"deltaValue--neutral",
	"deltaValue--up"
];
/**
* Default value formatter using formatMetricValue
*
* @param value - The numeric value to format
* @return Formatted string representation of the value
*/
const defaultValueFormatter = (value) => {
	return require_format_metric_value.formatMetricValue(value, "number", {
		useMultipliers: true,
		decimals: 1
	});
};
/**
* Default delta formatter using formatMetricValue
*
* @param value - The delta value to format
* @return Formatted percentage string
*/
const defaultDeltaFormatter = (value) => {
	return require_format_metric_value.formatMetricValue(value / 100, "average", {
		decimals: 0,
		signDisplay: "exceptZero"
	});
};
/**
* Build a bar's width. A hover-inset CSS variable (0 by default) is subtracted
* on hover, scaled by the bar's share so the pull-back is proportional to its
* length: the full-length (100%) bar — the one that reaches the value — pulls
* back the whole inset to keep its gap with the value, while shorter bars pull
* back proportionally less, down to ~0 for a very short bar.
*
* @param share - The bar's share of the row width, as a percentage.
* @return A CSS width value.
*/
const getBarWidth = (share) => `calc(${share}% - var(--a8c-charts-dimension-leaderboard-bar-hover-inset, 0px) * ${share} / 100)`;
const NO_FIGURE_COLUMNS = [];
const hasPreviousValue = (entry) => entry.previousValue != null && entry.previousShare != null;
const hasDeltaValue = (entry) => hasPreviousValue(entry) && entry.delta != null;
/**
* A figure's change, or a placeholder that says why there is none.
*
* @param props                  - Component props.
* @param props.delta            - The percentage change, or undefined when there is none to show.
* @param props.hasPreviousValue - Whether the figure had a previous value, which tells the two placeholders apart.
* @param props.deltaFormatter   - Formats the change.
* @param props.label            - The figure's name, read out before its change.
* @return The cell.
*/
const DeltaCell = ({ delta, hasPreviousValue: hasPrevious, deltaFormatter, label }) => {
	const name = label && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.VisuallyHidden, {
		render: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
		children: `${label} `
	});
	if (delta !== void 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Text, {
		className: (0, clsx.default)(require_leaderboard_chart_module.deltaValue, require_leaderboard_chart_module[DELTA_TREND_CLASS[Math.sign(delta) + 1]]),
		children: [name, deltaFormatter(delta)]
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Text, {
		className: (0, clsx.default)(require_leaderboard_chart_module.deltaValue, require_leaderboard_chart_module.deltaPlaceholder, require_leaderboard_chart_module[DELTA_TREND_CLASS[1]]),
		children: [
			name,
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				children: "—"
			}),
			/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.VisuallyHidden, {
				render: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
				children: hasPrevious ? (0, _wordpress_i18n.__)("Percentage change unavailable", "jetpack-charts") : (0, _wordpress_i18n.__)("No comparison data", "jetpack-charts")
			})
		]
	});
};
/**
* A layered row's cell that takes pointer events of its own (a value tooltip)
* sits above the row button; pass its clicks on so they still drill down.
*
* @param event - The click on the row.
*/
function forwardCellClickToRowButton(event) {
	if (event.target.closest("a, button")) return;
	event.currentTarget.querySelector(":scope > button")?.click();
}
const headingProps = {
	role: "heading",
	"aria-level": 3
};
const BarLabel = ({ label, isInteractiveRow, isHeading = false }) => {
	if (typeof label !== "string") return isHeading ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		...headingProps,
		children: label
	}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children: label });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Text, {
		className: require_leaderboard_chart_module.label,
		title: isInteractiveRow ? label : void 0,
		...isHeading ? headingProps : void 0,
		children: label
	});
};
const Bar = ({ share, color, animation, divergingScale }) => {
	const isNegative = share < 0;
	const sideMax = divergingScale?.[isNegative ? "negative" : "positive"];
	const width = sideMax ? Math.min(100, Math.abs(share) / sideMax * 100) : Math.abs(share);
	const bar = /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: (0, clsx.default)(require_leaderboard_chart_module.bar, {
			[require_leaderboard_chart_module["bar--animated"]]: animation,
			[require_leaderboard_chart_module["bar--negative"]]: divergingScale && isNegative
		}),
		style: {
			width: getBarWidth(width),
			backgroundColor: color
		}
	});
	if (!divergingScale) return bar;
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
		className: require_leaderboard_chart_module.barTrack,
		style: { gridTemplateColumns: `${divergingScale.negative}fr ${divergingScale.positive}fr` },
		children: bar
	});
};
const BarWithLabel = ({ entry, withComparison, withOverlayLabel, primaryColor, secondaryColor, animation, divergingScale, isPrimaryVisible = true, isComparisonVisible = true }) => {
	const showComparisonBar = withComparison && !withOverlayLabel && isComparisonVisible;
	const bars = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [isPrimaryVisible && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Bar, {
		share: entry.currentShare,
		color: primaryColor,
		animation,
		divergingScale
	}), showComparisonBar && hasPreviousValue(entry) && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(Bar, {
		share: entry.previousShare,
		color: secondaryColor,
		animation,
		divergingScale
	})] });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
		className: (0, clsx.default)(require_leaderboard_chart_module.barWithLabelContainer, { [require_leaderboard_chart_module["is-overlay"]]: withOverlayLabel }),
		children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarLabel, {
			label: entry.label,
			isInteractiveRow: Boolean(entry.onClick),
			isHeading: entry.heading
		}), !entry.heading && bars]
	});
};
/**
* LeaderboardChart component displays a ranked list of data with progress bars
* and optional comparison values.
*
* @param props                  - Component props
* @param props.data             - Array of leaderboard entries to display
* @param props.chartId          - Optional unique identifier for the chart
* @param props.width            - Optional width of the chart container in pixels
* @param props.height           - Optional height of the chart container in pixels
* @param props.withComparison   - Whether to show comparison data
* @param props.withOverlayLabel - Whether to overlay the label on top of the bar
* @param props.negativeBars     - How a negative value draws: from a shared zero point, or as an empty bar
* @param props.primaryColor     - Primary color for current period bars
* @param props.secondaryColor   - Secondary color for comparison period bars
* @param props.valueFormatter   - Custom formatter for values
* @param props.deltaFormatter   - Custom formatter for delta values
* @param props.figureColumns    - Columns of further figures, drawn after the value
* @param props.headings         - Column headings, drawn as the first row of the grid
* @param props.loading          - Whether the chart is in loading state
* @param props.fitRows          - Whether to show only the rows that fit the chart's height
* @param props.getOverflowEntry - Builds the row standing in for the rows `fitRows` hides
* @param props.animation        - Whether the chart should animate on load
* @param props.showLegend       - Whether to show legend
* @param props.legend           - Legend configuration (orientation, position, alignment, shape, shapeStyles, interactive)
* @param props.legendLabels     - Custom labels for legend items
* @param props.gap              - Spacing between legend and chart content
* @param props.children         - Child components for composition API
* @param props.className        - Additional CSS class name
* @param props.style            - Custom styling for the chart container
* @param props.ariaLabel        - Accessible name for the list, defaulting to "Leaderboard chart"
* @return JSX element representing the leaderboard chart
*/
const LeaderboardChartInternal = ({ data, chartId: providedChartId, width: propWidth, height: propHeight, withComparison = false, withOverlayLabel = false, negativeBars = "diverge", primaryColor, secondaryColor, valueFormatter = defaultValueFormatter, deltaFormatter = defaultDeltaFormatter, figureColumns, headings, animation, loading = false, fitRows = false, getOverflowEntry, showLegend = false, legend = {}, legendLabels, gap = "md", ariaLabel, className, style, children }) => {
	const legendInteractive = legend.interactive ?? false;
	const legendPosition = legend.position ?? "bottom";
	const chartId = require_use_chart_id.useChartId(providedChartId);
	const { leaderboardChart: leaderboardChartSettings } = require_use_global_charts_theme.useGlobalChartsTheme();
	const legendShapeStyles = {
		width: 8,
		height: 8,
		...legend.shapeStyles
	};
	const { legendChildren, nonLegendChildren } = require_use_chart_children.useChartChildren(children, "LeaderboardChart");
	const { labelSpacing } = leaderboardChartSettings;
	const { getElementStyles, isSeriesVisible } = require_use_global_charts_context.useGlobalChartsContext();
	const { color: resolvedPrimaryColor } = getElementStyles({
		index: 0,
		overrideColor: primaryColor
	});
	const { color: resolvedSecondaryColor } = getElementStyles({
		index: 1,
		overrideColor: secondaryColor
	});
	const legendItems = require_use_leaderboard_legend_items.useLeaderboardLegendItems({
		data: data || [],
		primaryColor,
		secondaryColor,
		withComparison,
		withOverlayLabel,
		legendLabels
	});
	const isPrimaryVisible = (0, react.useMemo)(() => {
		if (legendItems.length === 0) return true;
		return isSeriesVisible(chartId, legendItems[0].label);
	}, [
		chartId,
		legendItems,
		isSeriesVisible
	]);
	const isComparisonVisible = (0, react.useMemo)(() => {
		if (legendItems.length < 2) return true;
		return isSeriesVisible(chartId, legendItems[1].label);
	}, [
		chartId,
		legendItems,
		isSeriesVisible
	]);
	const allSeriesHidden = (0, react.useMemo)(() => {
		if (withComparison && !withOverlayLabel) return !isPrimaryVisible && !isComparisonVisible;
		return !isPrimaryVisible;
	}, [
		isPrimaryVisible,
		isComparisonVisible,
		withComparison,
		withOverlayLabel
	]);
	const withComparisonBars = withComparison && !withOverlayLabel;
	const pinnedIndices = (0, react.useMemo)(() => (data ?? []).flatMap((entry, index) => entry.pinned === "end" ? [index] : []), [data]);
	const { contentRef, fittedCount, tailCount, needsOverflow, ordersRows, isMeasurable } = require_use_fitted_row_count.useFittedRowCount(fitRows && !allSeriesHidden, data?.length ?? 0, data, pinnedIndices, Boolean(getOverflowEntry));
	const shouldFitRows = fitRows && isMeasurable;
	const shownCount = (0, react.useMemo)(() => {
		const pinned = new Set(pinnedIndices);
		const leading = (data ?? []).filter((_, index) => !pinned.has(index));
		let count = fittedCount;
		while (count > 0 && count < leading.length && leading[count - 1].heading) count--;
		return count;
	}, [
		data,
		pinnedIndices,
		fittedCount
	]);
	const rowSlots = (0, react.useMemo)(() => {
		const pinned = new Set(pinnedIndices);
		let leading = 0;
		let tail = needsOverflow ? 1 : 0;
		return (data ?? []).map((_, index) => pinned.has(index) ? {
			tail: true,
			position: tail++
		} : {
			tail: false,
			position: leading++
		});
	}, [
		data,
		pinnedIndices,
		needsOverflow
	]);
	const overflowEntry = (0, react.useMemo)(() => {
		if (!shouldFitRows || !needsOverflow || !getOverflowEntry || !data) return;
		const hidden = data.filter((entry, index) => {
			const slot = rowSlots[index];
			return !entry.heading && slot.position >= (slot.tail ? tailCount : shownCount);
		});
		return hidden.length > 0 ? getOverflowEntry(hidden) : void 0;
	}, [
		shouldFitRows,
		needsOverflow,
		getOverflowEntry,
		data,
		rowSlots,
		shownCount,
		tailCount
	]);
	const resolvedData = (0, react.useMemo)(() => require_resolve_leaderboard_entries.resolveLeaderboardEntries(overflowEntry ? [...data ?? [], overflowEntry] : data ?? [], {
		includePrevious: withComparisonBars,
		clampNegative: negativeBars === "clamp",
		scaledCount: data?.length ?? 0
	}), [
		data,
		overflowEntry,
		withComparisonBars,
		negativeBars
	]);
	const rowSequence = (0, react.useMemo)(() => {
		const indices = resolvedData.map((_, index) => index);
		if (!shouldFitRows) return indices;
		const isPinned = (index) => Boolean(rowSlots[index]?.tail);
		const isOverflow = (index) => index >= rowSlots.length;
		return [
			...indices.filter((index) => !isPinned(index) && !isOverflow(index)),
			...indices.filter(isOverflow),
			...indices.filter(isPinned)
		];
	}, [
		resolvedData,
		rowSlots,
		shouldFitRows
	]);
	const divergingScale = (0, react.useMemo)(() => {
		const scale = {
			negative: 0,
			positive: 0
		};
		for (const entry of resolvedData.slice(0, data?.length ?? 0)) {
			const shares = [entry.currentShare];
			if (withComparisonBars && hasPreviousValue(entry)) shares.push(entry.previousShare);
			for (const share of shares) {
				const side = share < 0 ? "negative" : "positive";
				scale[side] = Math.max(scale[side], Math.abs(share));
			}
		}
		return scale.negative > 0 ? scale : void 0;
	}, [
		resolvedData,
		data,
		withComparisonBars
	]);
	const isDataValid = Boolean(data && data.length > 0);
	const chartMetadata = (0, react.useMemo)(() => ({
		withComparison,
		withOverlayLabel
	}), [withComparison, withOverlayLabel]);
	require_use_chart_registration.useChartRegistration({
		chartId,
		legendItems,
		chartType: "leaderboard",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = require_use_prefers_reduced_motion.usePrefersReducedMotion();
	const showComparisonColumn = withComparison && isComparisonVisible;
	const hasDeltaColumn = showComparisonColumn && isPrimaryVisible;
	const shownFigureColumns = isPrimaryVisible && figureColumns || NO_FIGURE_COLUMNS;
	const valueTracks = (1 + shownFigureColumns.length) * (hasDeltaColumn ? 2 : 1);
	if (!data || data.length === 0) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_instance_context.ChartInstanceContext.Provider, {
		value: { chartId },
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_layout.ChartLayout, {
			legendPosition,
			legendElement: false,
			legendChildren,
			className: (0, clsx.default)("leaderboard-chart", require_leaderboard_chart_module.leaderboardChart, {
				[require_leaderboard_chart_module["leaderboardChart--responsive"]]: !propWidth && !propHeight,
				[require_leaderboard_chart_module["leaderboardChart--loading"]]: loading
			}, className),
			gap,
			style: {
				...style,
				width: propWidth || void 0,
				height: propHeight || void 0
			},
			trailingContent: nonLegendChildren,
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: require_leaderboard_chart_module.emptyState,
				children: loading ? (0, _wordpress_i18n.__)("Loading…", "jetpack-charts") : (0, _wordpress_i18n.__)("No data available", "jetpack-charts")
			})
		})
	});
	const legendElement = showLegend && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_legend.Legend, {
		orientation: legend.orientation ?? "horizontal",
		position: legendPosition,
		alignment: legend.alignment ?? "center",
		labelStyles: legend.labelStyles,
		itemClassName: legend.itemClassName,
		itemStyles: legend.itemStyles,
		shape: legend.shape ?? "circle",
		shapeStyles: legendShapeStyles,
		chartId,
		interactive: legendInteractive
	});
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_instance_context.ChartInstanceContext.Provider, {
		value: {
			chartId,
			legendItems,
			chartType: "leaderboard"
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_layout.ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren,
			className: (0, clsx.default)("leaderboard-chart", require_leaderboard_chart_module.leaderboardChart, {
				[require_leaderboard_chart_module["leaderboardChart--responsive"]]: !propWidth && !propHeight,
				[require_leaderboard_chart_module["leaderboardChart--loading"]]: loading
			}, className),
			gap,
			style: {
				...style,
				width: propWidth || void 0,
				height: propHeight || void 0
			},
			trailingContent: nonLegendChildren,
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				ref: contentRef,
				className: (0, clsx.default)(require_leaderboard_chart_module.leaderboardChart__content, { [require_leaderboard_chart_module["leaderboardChart__content--fit"]]: shouldFitRows }),
				children: [shouldFitRows && shownCount + tailCount === 0 && !allSeriesHidden && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: (0, clsx.default)(require_leaderboard_chart_module.emptyState, require_leaderboard_chart_module.fitEmptyState),
					children: (0, _wordpress_i18n.__)("Not enough space to display data", "jetpack-charts")
				}), allSeriesHidden ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
					className: require_leaderboard_chart_module.emptyState,
					children: require_get_all_hidden_message.getAllHiddenMessage(legendInteractive, "series")
				}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					role: "list",
					"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Leaderboard chart", "jetpack-charts"),
					"data-leaderboard-grid": true,
					className: (0, clsx.default)(require_leaderboard_chart_module.grid, { [require_leaderboard_chart_module["grid--comparison"]]: hasDeltaColumn }),
					style: shownFigureColumns.length > 0 ? { gridTemplateColumns: `minmax(0, 1fr) repeat(${valueTracks}, auto)` } : void 0,
					children: [headings && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						"aria-hidden": "true",
						"data-leaderboard-headings": true,
						className: (0, clsx.default)(require_leaderboard_chart_module.row, require_leaderboard_chart_module.headings, {
							[require_leaderboard_chart_module["headings--overlay"]]: withOverlayLabel,
							[require_leaderboard_chart_module["headings--comparison"]]: hasDeltaColumn
						}),
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Text, {
								variant: "heading-sm",
								className: require_leaderboard_chart_module.headingLabel,
								children: headings.label
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Text, {
								variant: "heading-sm",
								className: require_leaderboard_chart_module.heading,
								children: headings.value
							}),
							shownFigureColumns.map((column) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Text, {
								variant: "heading-sm",
								className: (0, clsx.default)(require_leaderboard_chart_module.heading, require_leaderboard_chart_module.figureHeading),
								children: column.label
							}, column.id))
						]
					}), rowSequence.map((rowIndex) => {
						const entry = resolvedData[rowIndex];
						const isOverflowRow = rowIndex === rowSlots.length;
						const slot = isOverflowRow ? OVERFLOW_ROW_SLOT : rowSlots[rowIndex];
						const isShown = !shouldFitRows || slot.position < (slot.tail ? tailCount : shownCount);
						const rowStyle = shouldFitRows ? {
							...!isShown && { visibility: "hidden" },
							...ordersRows && { order: isShown ? 0 : 1 }
						} : void 0;
						const rowKey = isOverflowRow ? OVERFLOW_ROW_KEY : entry.id;
						const rowMarker = isOverflowRow ? { "data-row-overflow": "" } : { "data-row-index": rowIndex };
						const hasPreviousPeriodValue = hasPreviousValue(entry);
						const hasDelta = hasDeltaValue(entry);
						const rowCells = /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Stack, {
							direction: "column",
							gap: labelSpacing,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(BarWithLabel, {
								entry,
								withComparison,
								withOverlayLabel,
								primaryColor: resolvedPrimaryColor,
								secondaryColor: resolvedSecondaryColor,
								divergingScale,
								isPrimaryVisible,
								isComparisonVisible,
								animation: animation && !loading && !prefersReducedMotion
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: (0, clsx.default)(require_leaderboard_chart_module.valueContainer, { [require_leaderboard_chart_module.overlayLabel]: withOverlayLabel }),
							children: [
								isPrimaryVisible && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Text, { children: valueFormatter(entry.currentValue) }),
								showComparisonColumn && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DeltaCell, {
									delta: hasDelta ? entry.delta : void 0,
									hasPreviousValue: hasPreviousPeriodValue,
									deltaFormatter
								}),
								shownFigureColumns.map((column) => {
									const figure = entry.figures?.[column.id];
									const hasPreviousFigure = figure?.previousValue != null;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Text, {
										className: require_leaderboard_chart_module.figureValue,
										children: figure && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.VisuallyHidden, {
											render: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}),
											children: [column.label, " "]
										}), (column.format ?? valueFormatter)(figure.value)] })
									}), showComparisonColumn && (figure ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)(DeltaCell, {
										delta: hasPreviousFigure ? figure.delta : void 0,
										hasPreviousValue: hasPreviousFigure,
										deltaFormatter,
										label: column.label
									}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {}))] }, column.id);
								})
							]
						})] });
						if (entry.onClick && entry.hasInteractiveLabel) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							role: "listitem",
							...rowMarker,
							style: rowStyle,
							className: require_leaderboard_chart_module.rowItem,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: (0, clsx.default)(require_leaderboard_chart_module.row, require_leaderboard_chart_module.interactiveRow, require_leaderboard_chart_module.layeredRow),
								onClick: forwardCellClickToRowButton,
								children: [
									rowCells,
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: require_leaderboard_chart_module.rowButton,
										onClick: entry.onClick,
										"aria-label": entry.ariaLabel
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_icons.Icon, {
										className: require_leaderboard_chart_module.chevron,
										icon: _wordpress_icons.chevronRight,
										size: 24
									})
								]
							})
						}, rowKey);
						if (entry.onClick) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							role: "listitem",
							...rowMarker,
							style: rowStyle,
							className: require_leaderboard_chart_module.rowItem,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								className: (0, clsx.default)(require_leaderboard_chart_module.row, require_leaderboard_chart_module.interactiveRow),
								onClick: entry.onClick,
								"aria-label": entry.ariaLabel,
								children: [rowCells, /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_icons.Icon, {
									className: require_leaderboard_chart_module.chevron,
									icon: _wordpress_icons.chevronRight,
									size: 24
								})]
							})
						}, rowKey);
						return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							role: "listitem",
							...rowMarker,
							style: rowStyle,
							className: (0, clsx.default)(require_leaderboard_chart_module.row, entry.heading && require_leaderboard_chart_module.headingRow),
							children: rowCells
						}, rowKey);
					})]
				})]
			})
		})
	});
};
const LeaderboardChartWithProvider = (props) => {
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LeaderboardChartInternal, { ...props });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(LeaderboardChartInternal, { ...props }) });
};
LeaderboardChartWithProvider.displayName = "LeaderboardChart";
const LeaderboardChart = require_create_composition.attachSubComponents(LeaderboardChartWithProvider, { Legend: require_legend.Legend });
const LeaderboardChartResponsive = require_create_composition.attachSubComponents(require_with_responsive.withResponsive(LeaderboardChartWithProvider, { waitForSize: false }), { Legend: require_legend.Legend });
exports.LeaderboardChartUnresponsive = LeaderboardChart;
exports.default = LeaderboardChartResponsive;

//# sourceMappingURL=leaderboard-chart.cjs.map