import { __ } from "@wordpress/i18n";
import { Icon, chevronRight } from "@wordpress/icons";
import { Stack, Text, VisuallyHidden } from "@wordpress/ui";
import clsx from "clsx";
import { Fragment, useContext, useMemo } from "react";
import { Legend } from "../../components/legend/legend.js";
import { usePrefersReducedMotion } from "../../hooks/use-prefers-reduced-motion.js";
import { GlobalChartsContext, GlobalChartsProvider } from "../../providers/chart-context/global-charts-provider.js";
import { useChartId } from "../../providers/chart-context/hooks/use-chart-id.js";
import { useChartRegistration } from "../../providers/chart-context/hooks/use-chart-registration.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { useGlobalChartsTheme } from "../../providers/chart-context/hooks/use-global-charts-theme.js";
import { formatMetricValue } from "../../utils/format-metric-value.js";
import { attachSubComponents } from "../../utils/create-composition.js";
import { useChartChildren } from "../private/chart-composition/use-chart-children.js";
import { ChartInstanceContext } from "../private/chart-instance-context/chart-instance-context.js";
import { ChartLayout } from "../private/chart-layout/chart-layout.js";
import { getAllHiddenMessage } from "../private/svg-empty-state/get-all-hidden-message.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import { useFittedRowCount } from "./hooks/use-fitted-row-count.js";
import { useLeaderboardLegendItems } from "./hooks/use-leaderboard-legend-items.js";
import leaderboard_chart_module_default from "./leaderboard-chart.module.scss.js";
import { resolveLeaderboardEntries } from "./private/resolve-leaderboard-entries.js";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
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
	return formatMetricValue(value, "number", {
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
	return formatMetricValue(value / 100, "average", {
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
	const name = label && /* @__PURE__ */ jsx(VisuallyHidden, {
		render: /* @__PURE__ */ jsx("span", {}),
		children: `${label} `
	});
	if (delta !== void 0) return /* @__PURE__ */ jsxs(Text, {
		className: clsx(leaderboard_chart_module_default.deltaValue, leaderboard_chart_module_default[DELTA_TREND_CLASS[Math.sign(delta) + 1]]),
		children: [name, deltaFormatter(delta)]
	});
	return /* @__PURE__ */ jsxs(Text, {
		className: clsx(leaderboard_chart_module_default.deltaValue, leaderboard_chart_module_default.deltaPlaceholder, leaderboard_chart_module_default[DELTA_TREND_CLASS[1]]),
		children: [
			name,
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				children: "—"
			}),
			/* @__PURE__ */ jsx(VisuallyHidden, {
				render: /* @__PURE__ */ jsx("span", {}),
				children: hasPrevious ? __("Percentage change unavailable", "jetpack-charts") : __("No comparison data", "jetpack-charts")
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
	if (typeof label !== "string") return isHeading ? /* @__PURE__ */ jsx("div", {
		...headingProps,
		children: label
	}) : /* @__PURE__ */ jsx(Fragment$1, { children: label });
	return /* @__PURE__ */ jsx(Text, {
		className: leaderboard_chart_module_default.label,
		title: isInteractiveRow ? label : void 0,
		...isHeading ? headingProps : void 0,
		children: label
	});
};
const Bar = ({ share, color, animation, divergingScale }) => {
	const isNegative = share < 0;
	const sideMax = divergingScale?.[isNegative ? "negative" : "positive"];
	const width = sideMax ? Math.min(100, Math.abs(share) / sideMax * 100) : Math.abs(share);
	const bar = /* @__PURE__ */ jsx("div", {
		className: clsx(leaderboard_chart_module_default.bar, {
			[leaderboard_chart_module_default["bar--animated"]]: animation,
			[leaderboard_chart_module_default["bar--negative"]]: divergingScale && isNegative
		}),
		style: {
			width: getBarWidth(width),
			backgroundColor: color
		}
	});
	if (!divergingScale) return bar;
	return /* @__PURE__ */ jsx("div", {
		className: leaderboard_chart_module_default.barTrack,
		style: { gridTemplateColumns: `${divergingScale.negative}fr ${divergingScale.positive}fr` },
		children: bar
	});
};
const BarWithLabel = ({ entry, withComparison, withOverlayLabel, primaryColor, secondaryColor, animation, divergingScale, isPrimaryVisible = true, isComparisonVisible = true }) => {
	const showComparisonBar = withComparison && !withOverlayLabel && isComparisonVisible;
	const bars = /* @__PURE__ */ jsxs(Fragment$1, { children: [isPrimaryVisible && /* @__PURE__ */ jsx(Bar, {
		share: entry.currentShare,
		color: primaryColor,
		animation,
		divergingScale
	}), showComparisonBar && hasPreviousValue(entry) && /* @__PURE__ */ jsx(Bar, {
		share: entry.previousShare,
		color: secondaryColor,
		animation,
		divergingScale
	})] });
	return /* @__PURE__ */ jsxs("div", {
		className: clsx(leaderboard_chart_module_default.barWithLabelContainer, { [leaderboard_chart_module_default["is-overlay"]]: withOverlayLabel }),
		children: [/* @__PURE__ */ jsx(BarLabel, {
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
	const chartId = useChartId(providedChartId);
	const { leaderboardChart: leaderboardChartSettings } = useGlobalChartsTheme();
	const legendShapeStyles = {
		width: 8,
		height: 8,
		...legend.shapeStyles
	};
	const { legendChildren, nonLegendChildren } = useChartChildren(children, "LeaderboardChart");
	const { labelSpacing } = leaderboardChartSettings;
	const { getElementStyles, isSeriesVisible } = useGlobalChartsContext();
	const { color: resolvedPrimaryColor } = getElementStyles({
		index: 0,
		overrideColor: primaryColor
	});
	const { color: resolvedSecondaryColor } = getElementStyles({
		index: 1,
		overrideColor: secondaryColor
	});
	const legendItems = useLeaderboardLegendItems({
		data: data || [],
		primaryColor,
		secondaryColor,
		withComparison,
		withOverlayLabel,
		legendLabels
	});
	const isPrimaryVisible = useMemo(() => {
		if (legendItems.length === 0) return true;
		return isSeriesVisible(chartId, legendItems[0].label);
	}, [
		chartId,
		legendItems,
		isSeriesVisible
	]);
	const isComparisonVisible = useMemo(() => {
		if (legendItems.length < 2) return true;
		return isSeriesVisible(chartId, legendItems[1].label);
	}, [
		chartId,
		legendItems,
		isSeriesVisible
	]);
	const allSeriesHidden = useMemo(() => {
		if (withComparison && !withOverlayLabel) return !isPrimaryVisible && !isComparisonVisible;
		return !isPrimaryVisible;
	}, [
		isPrimaryVisible,
		isComparisonVisible,
		withComparison,
		withOverlayLabel
	]);
	const withComparisonBars = withComparison && !withOverlayLabel;
	const pinnedIndices = useMemo(() => (data ?? []).flatMap((entry, index) => entry.pinned === "end" ? [index] : []), [data]);
	const { contentRef, fittedCount, tailCount, needsOverflow, ordersRows, isMeasurable } = useFittedRowCount(fitRows && !allSeriesHidden, data?.length ?? 0, data, pinnedIndices, Boolean(getOverflowEntry));
	const shouldFitRows = fitRows && isMeasurable;
	const shownCount = useMemo(() => {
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
	const rowSlots = useMemo(() => {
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
	const overflowEntry = useMemo(() => {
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
	const resolvedData = useMemo(() => resolveLeaderboardEntries(overflowEntry ? [...data ?? [], overflowEntry] : data ?? [], {
		includePrevious: withComparisonBars,
		clampNegative: negativeBars === "clamp",
		scaledCount: data?.length ?? 0
	}), [
		data,
		overflowEntry,
		withComparisonBars,
		negativeBars
	]);
	const rowSequence = useMemo(() => {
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
	const divergingScale = useMemo(() => {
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
	const chartMetadata = useMemo(() => ({
		withComparison,
		withOverlayLabel
	}), [withComparison, withOverlayLabel]);
	useChartRegistration({
		chartId,
		legendItems,
		chartType: "leaderboard",
		isDataValid,
		metadata: chartMetadata
	});
	const prefersReducedMotion = usePrefersReducedMotion();
	const showComparisonColumn = withComparison && isComparisonVisible;
	const hasDeltaColumn = showComparisonColumn && isPrimaryVisible;
	const shownFigureColumns = isPrimaryVisible && figureColumns || NO_FIGURE_COLUMNS;
	const valueTracks = (1 + shownFigureColumns.length) * (hasDeltaColumn ? 2 : 1);
	if (!data || data.length === 0) return /* @__PURE__ */ jsx(ChartInstanceContext.Provider, {
		value: { chartId },
		children: /* @__PURE__ */ jsx(ChartLayout, {
			legendPosition,
			legendElement: false,
			legendChildren,
			className: clsx("leaderboard-chart", leaderboard_chart_module_default.leaderboardChart, {
				[leaderboard_chart_module_default["leaderboardChart--responsive"]]: !propWidth && !propHeight,
				[leaderboard_chart_module_default["leaderboardChart--loading"]]: loading
			}, className),
			gap,
			style: {
				...style,
				width: propWidth || void 0,
				height: propHeight || void 0
			},
			trailingContent: nonLegendChildren,
			children: /* @__PURE__ */ jsx("div", {
				className: leaderboard_chart_module_default.emptyState,
				children: loading ? __("Loading…", "jetpack-charts") : __("No data available", "jetpack-charts")
			})
		})
	});
	const legendElement = showLegend && /* @__PURE__ */ jsx(Legend, {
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
	return /* @__PURE__ */ jsx(ChartInstanceContext.Provider, {
		value: {
			chartId,
			legendItems,
			chartType: "leaderboard"
		},
		children: /* @__PURE__ */ jsx(ChartLayout, {
			legendPosition,
			legendElement,
			legendChildren,
			className: clsx("leaderboard-chart", leaderboard_chart_module_default.leaderboardChart, {
				[leaderboard_chart_module_default["leaderboardChart--responsive"]]: !propWidth && !propHeight,
				[leaderboard_chart_module_default["leaderboardChart--loading"]]: loading
			}, className),
			gap,
			style: {
				...style,
				width: propWidth || void 0,
				height: propHeight || void 0
			},
			trailingContent: nonLegendChildren,
			children: /* @__PURE__ */ jsxs("div", {
				ref: contentRef,
				className: clsx(leaderboard_chart_module_default.leaderboardChart__content, { [leaderboard_chart_module_default["leaderboardChart__content--fit"]]: shouldFitRows }),
				children: [shouldFitRows && shownCount + tailCount === 0 && !allSeriesHidden && /* @__PURE__ */ jsx("div", {
					className: clsx(leaderboard_chart_module_default.emptyState, leaderboard_chart_module_default.fitEmptyState),
					children: __("Not enough space to display data", "jetpack-charts")
				}), allSeriesHidden ? /* @__PURE__ */ jsx("div", {
					className: leaderboard_chart_module_default.emptyState,
					children: getAllHiddenMessage(legendInteractive, "series")
				}) : /* @__PURE__ */ jsxs("div", {
					role: "list",
					"aria-label": ariaLabel ?? __("Leaderboard chart", "jetpack-charts"),
					"data-leaderboard-grid": true,
					className: clsx(leaderboard_chart_module_default.grid, { [leaderboard_chart_module_default["grid--comparison"]]: hasDeltaColumn }),
					style: shownFigureColumns.length > 0 ? { gridTemplateColumns: `minmax(0, 1fr) repeat(${valueTracks}, auto)` } : void 0,
					children: [headings && /* @__PURE__ */ jsxs("div", {
						"aria-hidden": "true",
						"data-leaderboard-headings": true,
						className: clsx(leaderboard_chart_module_default.row, leaderboard_chart_module_default.headings, {
							[leaderboard_chart_module_default["headings--overlay"]]: withOverlayLabel,
							[leaderboard_chart_module_default["headings--comparison"]]: hasDeltaColumn
						}),
						children: [
							/* @__PURE__ */ jsx(Text, {
								variant: "heading-sm",
								className: leaderboard_chart_module_default.headingLabel,
								children: headings.label
							}),
							/* @__PURE__ */ jsx(Text, {
								variant: "heading-sm",
								className: leaderboard_chart_module_default.heading,
								children: headings.value
							}),
							shownFigureColumns.map((column) => /* @__PURE__ */ jsx(Text, {
								variant: "heading-sm",
								className: clsx(leaderboard_chart_module_default.heading, leaderboard_chart_module_default.figureHeading),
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
						const rowCells = /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(Stack, {
							direction: "column",
							gap: labelSpacing,
							children: /* @__PURE__ */ jsx(BarWithLabel, {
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
						}), /* @__PURE__ */ jsxs("div", {
							className: clsx(leaderboard_chart_module_default.valueContainer, { [leaderboard_chart_module_default.overlayLabel]: withOverlayLabel }),
							children: [
								isPrimaryVisible && /* @__PURE__ */ jsx(Text, { children: valueFormatter(entry.currentValue) }),
								showComparisonColumn && /* @__PURE__ */ jsx(DeltaCell, {
									delta: hasDelta ? entry.delta : void 0,
									hasPreviousValue: hasPreviousPeriodValue,
									deltaFormatter
								}),
								shownFigureColumns.map((column) => {
									const figure = entry.figures?.[column.id];
									const hasPreviousFigure = figure?.previousValue != null;
									return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Text, {
										className: leaderboard_chart_module_default.figureValue,
										children: figure && /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsxs(VisuallyHidden, {
											render: /* @__PURE__ */ jsx("span", {}),
											children: [column.label, " "]
										}), (column.format ?? valueFormatter)(figure.value)] })
									}), showComparisonColumn && (figure ? /* @__PURE__ */ jsx(DeltaCell, {
										delta: hasPreviousFigure ? figure.delta : void 0,
										hasPreviousValue: hasPreviousFigure,
										deltaFormatter,
										label: column.label
									}) : /* @__PURE__ */ jsx("span", {}))] }, column.id);
								})
							]
						})] });
						if (entry.onClick && entry.hasInteractiveLabel) return /* @__PURE__ */ jsx("div", {
							role: "listitem",
							...rowMarker,
							style: rowStyle,
							className: leaderboard_chart_module_default.rowItem,
							children: /* @__PURE__ */ jsxs("div", {
								className: clsx(leaderboard_chart_module_default.row, leaderboard_chart_module_default.interactiveRow, leaderboard_chart_module_default.layeredRow),
								onClick: forwardCellClickToRowButton,
								children: [
									rowCells,
									/* @__PURE__ */ jsx("button", {
										type: "button",
										className: leaderboard_chart_module_default.rowButton,
										onClick: entry.onClick,
										"aria-label": entry.ariaLabel
									}),
									/* @__PURE__ */ jsx(Icon, {
										className: leaderboard_chart_module_default.chevron,
										icon: chevronRight,
										size: 24
									})
								]
							})
						}, rowKey);
						if (entry.onClick) return /* @__PURE__ */ jsx("div", {
							role: "listitem",
							...rowMarker,
							style: rowStyle,
							className: leaderboard_chart_module_default.rowItem,
							children: /* @__PURE__ */ jsxs("button", {
								type: "button",
								className: clsx(leaderboard_chart_module_default.row, leaderboard_chart_module_default.interactiveRow),
								onClick: entry.onClick,
								"aria-label": entry.ariaLabel,
								children: [rowCells, /* @__PURE__ */ jsx(Icon, {
									className: leaderboard_chart_module_default.chevron,
									icon: chevronRight,
									size: 24
								})]
							})
						}, rowKey);
						return /* @__PURE__ */ jsx("div", {
							role: "listitem",
							...rowMarker,
							style: rowStyle,
							className: clsx(leaderboard_chart_module_default.row, entry.heading && leaderboard_chart_module_default.headingRow),
							children: rowCells
						}, rowKey);
					})]
				})]
			})
		})
	});
};
const LeaderboardChartWithProvider = (props) => {
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(LeaderboardChartInternal, { ...props });
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(LeaderboardChartInternal, { ...props }) });
};
LeaderboardChartWithProvider.displayName = "LeaderboardChart";
const LeaderboardChart = attachSubComponents(LeaderboardChartWithProvider, { Legend });
const LeaderboardChartResponsive = attachSubComponents(withResponsive(LeaderboardChartWithProvider, { waitForSize: false }), { Legend });
export { LeaderboardChart as LeaderboardChartUnresponsive, LeaderboardChartResponsive as default };

//# sourceMappingURL=leaderboard-chart.js.map