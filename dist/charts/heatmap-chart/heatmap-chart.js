import { __toESM } from "../../_virtual/_rolldown/runtime.js";
import { formatNumber, formatNumberCompact } from "@automattic/number-formatters";
import { useTooltip } from "@visx/tooltip";
import { __, sprintf } from "@wordpress/i18n";
import clsx from "clsx";
import { require_fast_deep_equal } from "../../vendor/fast-deep-equal/index.js";
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { BoundedTooltip } from "../../components/tooltip/private/bounded-tooltip.js";
import { useIsomorphicLayoutEffect } from "../../hooks/use-isomorphic-layout-effect.js";
import { GlobalChartsContext, GlobalChartsProvider } from "../../providers/chart-context/global-charts-provider.js";
import { useChartId } from "../../providers/chart-context/hooks/use-chart-id.js";
import { useChartScopeElement } from "../../providers/chart-scope/use-chart-scope-element.js";
import { useGlobalChartsContext } from "../../providers/chart-context/hooks/use-global-charts-context.js";
import { CATALOG_POINTERS } from "../../providers/chart-context/private/catalog-pointers.js";
import { blendRgb, hexToRgb } from "../../providers/chart-context/private/perceptual-color.js";
import { resolveOpaqueHex } from "../../providers/chart-context/private/resolve-opaque-hex.js";
import { useStandaloneScopeClass } from "../../providers/chart-scope/use-standalone-scope-class.js";
import { attachSubComponents } from "../../utils/create-composition.js";
import { isValidHexColor, normalizeColorToHex } from "../../utils/color-utils.js";
import { createCssVariableResolver } from "../../utils/resolve-css-var.js";
import { warnOnce } from "../../utils/warn-once.js";
import { Center } from "../private/center/center.js";
import { useChartChildren } from "../private/chart-composition/use-chart-children.js";
import { ChartInstanceContext } from "../private/chart-instance-context/chart-instance-context.js";
import { ChartLayout } from "../private/chart-layout/chart-layout.js";
import { pickLabelTextColorForFill, resolveLabelRoles } from "../private/label-text-color.js";
import { withResponsive } from "../private/with-responsive/with-responsive.js";
import heatmap_chart_module_default from "./heatmap-chart.module.scss.js";
import { canPlaceOnLogScale, getExtentOf, getLogValue, getNormalizedValue, isEmptyValue, isPresent, scaleValues } from "./private/use-heatmap-colors.js";
import { fitCompactCells } from "./private/fit-compact-cells.js";
import { getBucketedValue, getValueBuckets } from "./private/heatmap-buckets.js";
import { getHeatmapScale } from "./private/heatmap-scale.js";
import { HeatmapContext } from "./private/heatmap-context.js";
import { HeatmapLegend } from "./private/heatmap-legend.js";
import { resolveColumnGroups, wrapColumnGroups } from "./private/column-groups.js";
import { firstCalendarCell, firstGridCell, isNavigationKey, stepCalendarCell, stepGridCell } from "./private/keyboard-navigation.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/charts/heatmap-chart/heatmap-chart.tsx
var import_fast_deep_equal = /* @__PURE__ */ __toESM(require_fast_deep_equal(), 1);
const CELL_VALUE_MODIFIER = {
	label: void 0,
	"label-inverse": heatmap_chart_module_default["heatmap-chart__cell-value--inverse"],
	black: heatmap_chart_module_default["heatmap-chart__cell-value--black"],
	white: heatmap_chart_module_default["heatmap-chart__cell-value--white"]
};
const NO_ROW_LABELS = [];
const TOOLTIP_BOX_STYLE = { zIndex: 3 };
const largest = (root, selector, size) => Math.max(0, ...Array.from(root.querySelectorAll(selector), (el) => el[size]));
const gridBox = (chart, grid) => {
	let height = chart.clientHeight;
	const rowGap = parseFloat(getComputedStyle(chart).rowGap) || 0;
	Array.from(chart.children).forEach((child) => {
		const { display, position } = getComputedStyle(child);
		if (child === grid || display === "none" || position === "absolute" || position === "fixed") return;
		height -= child.offsetHeight + rowGap;
	});
	return {
		width: chart.clientWidth,
		height
	};
};
const cellName = (info) => info.cellLabel || [
	info.groupLabel,
	info.columnLabel,
	info.rowLabel
].filter(Boolean).join(" ");
const withIncompleteNote = (text, partial) => partial ? sprintf(__("%s (incomplete)", "jetpack-charts"), text) : text;
const HeatmapChartInternal = ({ data, chartId: providedChartId, width = 0, height = 0, className, compact = false, fitCells = false, showValues, maxCellWidth, maxCellHeight, minCellWidth, minCellHeight, rowLabels = NO_ROW_LABELS, columnGroups, keyboardNavigation = "grid", ariaLabel, primaryColor, scale: valueScale = "linear", gap = "md", withTooltips = false, renderTooltip, tooltipStyle, children }) => {
	const chartId = useChartId(providedChartId);
	const tooltipBoxStyle = tooltipStyle ? {
		...TOOLTIP_BOX_STYLE,
		...tooltipStyle
	} : TOOLTIP_BOX_STYLE;
	const { getElementStyles, theme } = useGlobalChartsContext();
	const scopeElement = useChartScopeElement();
	const { heatmapChart: heatmapChartSettings } = theme;
	const { nonLegendChildren } = useChartChildren(children, "HeatmapChart");
	const [selected, setSelected] = useState();
	const { tooltipOpen, tooltipLeft, tooltipTop, tooltipData, showTooltip, hideTooltip } = useTooltip();
	const standaloneScopeClass = useStandaloneScopeClass();
	const containerRef = useRef(null);
	const chartRef = useRef(null);
	const [labelRoles, setLabelRoles] = useState(null);
	const getTooltipOrigin = useCallback(() => chartRef.current?.getBoundingClientRect() ?? null, []);
	const { color: primaryColorHex } = getElementStyles({
		index: 0,
		overrideColor: primaryColor
	});
	const resolveAtScope = createCssVariableResolver(scopeElement);
	const chartBackgroundHex = resolveOpaqueHex(CATALOG_POINTERS.background, resolveAtScope) ?? "#ffffff";
	const emptyCellHex = resolveOpaqueHex(CATALOG_POINTERS.track, resolveAtScope);
	const primaryHex = normalizeColorToHex(primaryColorHex);
	const scale = useMemo(() => isValidHexColor(primaryHex) ? getHeatmapScale(primaryHex, chartBackgroundHex, emptyCellHex) : null, [
		primaryHex,
		chartBackgroundHex,
		emptyCellHex
	]);
	const fillVars = useMemo(() => ({
		"--a8c-charts-color-heatmap-primary": primaryColorHex,
		...scale && {
			"--a8c-charts-color-heatmap-low": scale.low,
			"--a8c-charts-color-heatmap-high": scale.high
		}
	}), [primaryColorHex, scale]);
	const cellTextColor = (intensity) => scale ? pickLabelTextColorForFill(blendRgb(hexToRgb(scale.high), hexToRgb(scale.low), intensity), labelRoles, "label") : "label";
	useIsomorphicLayoutEffect(() => {
		if (!containerRef.current) return;
		const next = resolveLabelRoles(createCssVariableResolver(containerRef.current));
		setLabelRoles((previous) => (0, import_fast_deep_equal.default)(previous, next) ? previous : next);
	}, [
		data,
		className,
		primaryColorHex,
		chartBackgroundHex
	]);
	const values = useMemo(() => scaleValues(data), [data]);
	const extent = useMemo(() => getExtentOf(values), [values]);
	const buckets = useMemo(() => getValueBuckets(values, extent, 5), [values, extent]);
	const logUnusable = valueScale === "log" && !canPlaceOnLogScale(extent);
	if (logUnusable) warnOnce("heatmap:logScale", "The log scale needs every value above zero, so the cells keep their placement by distance.");
	const effectiveScale = logUnusable ? "linear" : valueScale;
	const placeOnScale = useCallback((value) => {
		if (effectiveScale === "buckets") return getBucketedValue(value, buckets);
		if (effectiveScale === "log") return getLogValue(value, extent, 5);
		return getNormalizedValue(value, extent);
	}, [
		effectiveScale,
		extent,
		buckets
	]);
	const heatmapContext = useMemo(() => ({
		extent,
		buckets,
		scale: effectiveScale,
		fillVars
	}), [
		extent,
		buckets,
		effectiveScale,
		fillVars
	]);
	const columns = data.length;
	const rows = Math.max(0, ...data.map((column) => column.data.length));
	const groupLayout = useMemo(() => resolveColumnGroups(columnGroups, columns, 2), [columnGroups, columns]);
	const { compactCellGap, compactCellSize, groupGap } = heatmapChartSettings;
	const drawValues = showValues ?? !compact;
	const hasColumnLabels = data.some((column) => Boolean(column.label));
	const hasGroups = groupLayout.groups.length > 0;
	const [fit, setFit] = useState(null);
	const hasSummary = data.some((column) => column.summary);
	const fitting = compact && fitCells && !hasSummary;
	if (fitCells && !fitting) warnOnce("heatmap:fitCells", "fitCells applies only in compact mode without summary columns, so the cells keep their size.");
	useIsomorphicLayoutEffect(() => {
		const chart = chartRef.current;
		const grid = containerRef.current;
		if (!fitting || !chart || !grid) {
			setFit(null);
			return;
		}
		const measure = () => {
			const next = fitCompactCells({
				...gridBox(chart, grid),
				layout: groupLayout,
				rows,
				cellGap: compactCellGap,
				groupGap,
				rowLabelWidth: largest(grid, `.${heatmap_chart_module_default["heatmap-chart__row-label"]}`, "offsetWidth"),
				columnLabelHeight: hasColumnLabels ? largest(grid, `.${heatmap_chart_module_default["heatmap-chart__col-label"]}`, "offsetHeight") : null,
				groupLabelHeight: hasGroups ? largest(grid, `.${heatmap_chart_module_default["heatmap-chart__group-label"]}`, "offsetHeight") : null,
				minCellSize: compactCellSize
			});
			setFit((previous) => (0, import_fast_deep_equal.default)(previous, next) ? previous : next);
		};
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(() => flushSync(measure));
		observer.observe(chart);
		return () => observer.disconnect();
	}, [
		fitting,
		groupLayout,
		rows,
		hasColumnLabels,
		hasGroups,
		compactCellGap,
		compactCellSize,
		groupGap
	]);
	const wrapped = useMemo(() => fit ? wrapColumnGroups(groupLayout, fit.bands) : null, [fit, groupLayout]);
	const buildTooltipData = useCallback((columnIndex, rowIndex) => {
		const cell = data[columnIndex]?.data[rowIndex];
		const group = groupLayout.columns[columnIndex]?.group;
		return {
			value: cell?.value ?? null,
			rowLabel: rowLabels[rowIndex],
			columnLabel: data[columnIndex]?.label,
			groupLabel: group === void 0 ? void 0 : groupLayout.groups[group]?.label,
			cellLabel: cell?.label,
			partial: cell?.partial === true && !data[columnIndex]?.summary,
			row: rowIndex,
			column: columnIndex
		};
	}, [
		data,
		rowLabels,
		groupLayout
	]);
	const onChartBlur = useCallback(() => {
		setSelected(void 0);
		hideTooltip();
	}, [hideTooltip]);
	const isCellInert = useCallback((col, row) => {
		const cell = data[col]?.data[row];
		return cell?.hidden === true || cell?.placeholder === true;
	}, [data]);
	const blocks = useMemo(() => {
		const grouped = groupLayout.groups.map((group, index) => {
			const start = groupLayout.columns.findIndex((column) => column.group === index);
			return {
				start,
				end: start + group.span
			};
		});
		const groupedEnd = grouped.length ? grouped[grouped.length - 1].end : 0;
		return groupedEnd < columns ? [...grouped, {
			start: groupedEnd,
			end: columns
		}] : grouped;
	}, [groupLayout, columns]);
	const onChartKeyDown = useCallback((event) => {
		if (event.key === "Tab" || event.key === "Escape") {
			setSelected(void 0);
			hideTooltip();
			return;
		}
		if (!isNavigationKey(event.key, keyboardNavigation)) return;
		event.preventDefault();
		const grid = {
			columns,
			rows,
			isInert: isCellInert
		};
		if (selected === void 0) {
			setSelected(keyboardNavigation === "calendar" ? firstCalendarCell(grid, blocks) : firstGridCell(grid));
			return;
		}
		const next = keyboardNavigation === "calendar" ? stepCalendarCell(grid, blocks, selected, event.key) : stepGridCell(grid, selected, event.key);
		if (next) setSelected(next);
	}, [
		rows,
		columns,
		selected,
		hideTooltip,
		isCellInert,
		keyboardNavigation,
		blocks
	]);
	const handleCellMouseMove = useCallback((event) => {
		if (!withTooltips) return;
		const origin = getTooltipOrigin();
		if (!origin) return;
		const target = event.currentTarget;
		const columnIndex = Number(target.dataset.column);
		const rowIndex = Number(target.dataset.row);
		showTooltip({
			tooltipLeft: event.clientX - origin.left,
			tooltipTop: event.clientY - origin.top,
			tooltipData: buildTooltipData(columnIndex, rowIndex)
		});
	}, [
		withTooltips,
		showTooltip,
		buildTooltipData,
		getTooltipOrigin
	]);
	const getCellElement = useCallback((col, row) => typeof document !== "undefined" ? document.getElementById(`${chartId}-cell-${col}-${row}`) : null, [chartId]);
	const handleCellMouseLeave = useCallback(() => {
		if (withTooltips && selected === void 0) hideTooltip();
	}, [
		withTooltips,
		selected,
		hideTooltip
	]);
	useEffect(() => {
		if (selected && (selected.column >= columns || selected.row >= rows)) setSelected(void 0);
	}, [
		selected,
		columns,
		rows
	]);
	useEffect(() => {
		if (selected === void 0) return;
		getCellElement(selected.column, selected.row)?.scrollIntoView?.({
			block: "nearest",
			inline: "nearest"
		});
	}, [selected, getCellElement]);
	useEffect(() => {
		if (!withTooltips || selected === void 0) return;
		const origin = getTooltipOrigin();
		if (!origin) return;
		const rect = getCellElement(selected.column, selected.row)?.getBoundingClientRect();
		showTooltip({
			tooltipLeft: rect ? rect.left + rect.width / 2 - origin.left : 0,
			tooltipTop: rect ? rect.top + rect.height / 2 - origin.top : 0,
			tooltipData: buildTooltipData(selected.column, selected.row)
		});
	}, [
		selected,
		withTooltips,
		getCellElement,
		buildTooltipData,
		showTooltip,
		getTooltipOrigin
	]);
	const defaultRenderTooltip = useCallback((info) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("strong", { children: withIncompleteNote(cellName(info), info.partial) }), /* @__PURE__ */ jsx("div", { children: info.value === null ? __("No data", "jetpack-charts") : formatNumber(info.value) })] }), []);
	if (!columns || !rows) return /* @__PURE__ */ jsx(Center, {
		className: clsx("heatmap-chart", heatmap_chart_module_default["heatmap-chart"], className),
		style: {
			width: width || void 0,
			height: height || void 0
		},
		children: /* @__PURE__ */ jsx("span", {
			className: heatmap_chart_module_default["heatmap-chart__empty"],
			children: __("No data available", "jetpack-charts")
		})
	});
	const columnTrack = compact ? "var(--a8c-charts-dimension-heatmap-cell-size)" : `minmax(${minCellWidth ?? 0}px, ${maxCellWidth ? `${maxCellWidth}px` : "1fr"})`;
	const rowTrack = compact ? "var(--a8c-charts-dimension-heatmap-cell-size)" : `minmax(${minCellHeight ?? 0}px, ${maxCellHeight ? `${maxCellHeight}px` : "1fr"})`;
	const placed = wrapped ?? groupLayout;
	const columnLine = (columnIndex) => placed.columns[columnIndex].line;
	const bandOf = (columnIndex) => placed.columns[columnIndex].band;
	const { bands } = placed;
	const bandRowCount = (hasColumnLabels ? 1 : 0) + rows + (hasGroups ? 1 : 0) + 1;
	const labelRowOf = (band) => 1 + band * bandRowCount;
	const dataRowOf = (band, rowIndex) => labelRowOf(band) + (hasColumnLabels ? 1 : 0) + rowIndex;
	const dataTrack = (column) => column.summary ? "minmax(auto, max-content)" : columnTrack;
	const gapTrack = compact ? `minmax(${groupGap}px, 1fr)` : `${groupGap}px`;
	const columnTracks = wrapped ? wrapped.slotSpans.map((span, slot) => [...slot > 0 ? [gapTrack] : [], ...Array(span).fill(columnTrack)].join(" ")).join(" ") : data.map((column, columnIndex) => groupLayout.columns[columnIndex].gapBefore ? `${gapTrack} ${dataTrack(column)}` : dataTrack(column)).join(" ");
	const bandTracks = `${hasColumnLabels ? "auto " : ""}repeat(${rows}, ${rowTrack})${hasGroups ? " auto" : ""}`;
	const gridStyle = {
		...fillVars,
		gridTemplateColumns: `auto ${columnTracks}`,
		gridTemplateRows: Array(bands).fill(bandTracks).join(` ${groupGap}px `)
	};
	if (compact) {
		gridStyle["--a8c-charts-dimension-heatmap-cell-gap"] = `${compactCellGap}px`;
		gridStyle["--a8c-charts-dimension-heatmap-cell-size"] = `${fit?.cellSize ?? compactCellSize}px`;
	}
	const summaryGaps = (columnIndex) => {
		if (!data[columnIndex]?.summary) return {};
		return {
			[heatmap_chart_module_default["heatmap-chart__gap-start"]]: columnIndex > 0 && !data[columnIndex - 1]?.summary,
			[heatmap_chart_module_default["heatmap-chart__gap-end"]]: columnIndex < columns - 1 && !data[columnIndex + 1]?.summary
		};
	};
	const activeDescendant = selected ? `${chartId}-cell-${selected.column}-${selected.row}` : void 0;
	const heightCapped = !compact && Boolean(maxCellHeight);
	return /* @__PURE__ */ jsx(HeatmapContext.Provider, {
		value: heatmapContext,
		children: /* @__PURE__ */ jsx(ChartInstanceContext.Provider, {
			value: { chartId },
			children: /* @__PURE__ */ jsxs(ChartLayout, {
				legendPosition: "bottom",
				legendChildren: [],
				trailingContent: nonLegendChildren,
				gap,
				rootRef: chartRef,
				className: clsx("heatmap-chart", heatmap_chart_module_default["heatmap-chart"], className, { [heatmap_chart_module_default["heatmap-chart--height-capped"]]: heightCapped }),
				style: {
					width: width || void 0,
					height: height || void 0
				},
				"data-chart-id": `heatmap-chart-${chartId}`,
				children: [/* @__PURE__ */ jsxs("div", {
					ref: containerRef,
					role: "grid",
					"aria-label": ariaLabel ?? __("Heatmap chart", "jetpack-charts"),
					"aria-rowcount": rows,
					"aria-colcount": columns,
					"aria-activedescendant": activeDescendant,
					tabIndex: 0,
					onBlur: onChartBlur,
					onKeyDown: onChartKeyDown,
					className: clsx(heatmap_chart_module_default["heatmap-chart__grid"], {
						[heatmap_chart_module_default["heatmap-chart__grid--compact"]]: compact,
						[heatmap_chart_module_default["heatmap-chart__grid--flex-gaps"]]: compact && hasGroups,
						[heatmap_chart_module_default["heatmap-chart__grid--height-capped"]]: heightCapped
					}),
					style: gridStyle,
					children: [
						hasColumnLabels && /* @__PURE__ */ jsxs("div", {
							role: "row",
							"aria-hidden": "true",
							className: heatmap_chart_module_default["heatmap-chart__row"],
							children: [/* @__PURE__ */ jsx("span", { style: {
								gridColumn: 1,
								gridRow: labelRowOf(0)
							} }), data.map((column, columnIndex) => /* @__PURE__ */ jsx("span", {
								style: {
									gridColumn: columnLine(columnIndex),
									gridRow: labelRowOf(bandOf(columnIndex))
								},
								className: clsx(heatmap_chart_module_default["heatmap-chart__col-label"], {
									[heatmap_chart_module_default["heatmap-chart__col-label--summary"]]: column.summary,
									...summaryGaps(columnIndex)
								}),
								children: column.label
							}, `col-${columnIndex}`))]
						}),
						Array.from({ length: rows }).map((_row, rowIndex) => {
							const labelVisible = !compact || rowIndex % 2 === 0;
							return /* @__PURE__ */ jsxs("div", {
								role: "row",
								"aria-rowindex": rowIndex + 1,
								className: heatmap_chart_module_default["heatmap-chart__row"],
								children: [Array.from({ length: bands }).map((_band, band) => /* @__PURE__ */ jsx("span", {
									"aria-hidden": "true",
									className: heatmap_chart_module_default["heatmap-chart__row-label"],
									style: {
										gridColumn: 1,
										gridRow: dataRowOf(band, rowIndex)
									},
									children: labelVisible ? rowLabels[rowIndex] ?? "" : ""
								}, `row-label-${band}`)), data.map((column, columnIndex) => {
									const cell = column.data[rowIndex];
									const placement = {
										gridColumn: columnLine(columnIndex),
										gridRow: dataRowOf(bandOf(columnIndex), rowIndex)
									};
									if (cell?.hidden) return /* @__PURE__ */ jsx("div", {
										"aria-hidden": "true",
										style: placement,
										className: clsx(heatmap_chart_module_default["heatmap-chart__cell"], heatmap_chart_module_default["heatmap-chart__cell--hidden"])
									}, `cell-${columnIndex}-${rowIndex}`);
									if (cell?.placeholder) return /* @__PURE__ */ jsx("div", {
										"aria-hidden": "true",
										style: placement,
										className: clsx(heatmap_chart_module_default["heatmap-chart__cell"], heatmap_chart_module_default["heatmap-chart__cell--placeholder"])
									}, `cell-${columnIndex}-${rowIndex}`);
									const value = cell?.value ?? null;
									const present = isPresent(value);
									const info = buildTooltipData(columnIndex, rowIndex);
									const partial = info.partial === true;
									if (column.summary) {} else if (partial) {}
									const filled = present && !partial && !column.summary && !isEmptyValue(value, extent);
									const normalized = filled ? placeOnScale(value) : 0;
									const valueLabel = info.value === null ? __("No data", "jetpack-charts") : formatNumber(info.value);
									const accessibleLabel = withIncompleteNote(`${cellName(info)}: ${valueLabel}`, partial);
									return /* @__PURE__ */ jsx("div", {
										id: `${chartId}-cell-${columnIndex}-${rowIndex}`,
										role: "gridcell",
										tabIndex: -1,
										"aria-colindex": columnIndex + 1,
										"aria-label": accessibleLabel,
										"data-column": columnIndex,
										"data-row": rowIndex,
										className: clsx(heatmap_chart_module_default["heatmap-chart__cell"], {
											[heatmap_chart_module_default["heatmap-chart__cell--filled"]]: filled,
											[heatmap_chart_module_default["heatmap-chart__cell--summary"]]: column.summary,
											[heatmap_chart_module_default["heatmap-chart__cell--partial"]]: partial,
											...summaryGaps(columnIndex),
											[heatmap_chart_module_default["heatmap-chart__cell--selected"]]: selected?.column === columnIndex && selected?.row === rowIndex
										}),
										style: {
											...placement,
											...filled ? { "--a8c-charts-heatmap-cell-intensity": normalized } : {}
										},
										onMouseMove: handleCellMouseMove,
										onMouseLeave: handleCellMouseLeave,
										children: (drawValues || column.summary) && present && /* @__PURE__ */ jsx("span", {
											className: clsx(heatmap_chart_module_default["heatmap-chart__cell-value"], (filled || partial) && CELL_VALUE_MODIFIER[cellTextColor(normalized)]),
											children: formatNumberCompact(value)
										})
									}, `cell-${columnIndex}-${rowIndex}`);
								})]
							}, `row-${rowIndex}`);
						}),
						hasGroups && /* @__PURE__ */ jsx("div", {
							role: "row",
							"aria-hidden": "true",
							className: heatmap_chart_module_default["heatmap-chart__row"],
							children: placed.groups.map((group, groupIndex) => /* @__PURE__ */ jsx("span", {
								className: heatmap_chart_module_default["heatmap-chart__group-label"],
								style: {
									gridColumn: `${group.line} / span ${group.span}`,
									gridRow: dataRowOf(group.band, rows)
								},
								children: group.label
							}, `group-${groupIndex}`))
						})
					]
				}), withTooltips && tooltipOpen && tooltipData && /* @__PURE__ */ jsx(BoundedTooltip, {
					top: tooltipTop,
					left: tooltipLeft,
					style: tooltipBoxStyle,
					children: /* @__PURE__ */ jsx("div", {
						className: standaloneScopeClass,
						role: "tooltip",
						tabIndex: -1,
						children: (renderTooltip ?? defaultRenderTooltip)(tooltipData)
					})
				})]
			})
		})
	});
};
const HeatmapChartWithProvider = (props) => {
	if (useContext(GlobalChartsContext)) return /* @__PURE__ */ jsx(HeatmapChartInternal, { ...props });
	return /* @__PURE__ */ jsx(GlobalChartsProvider, { children: /* @__PURE__ */ jsx(HeatmapChartInternal, { ...props }) });
};
HeatmapChartWithProvider.displayName = "HeatmapChart";
const HeatmapChart = attachSubComponents(HeatmapChartWithProvider, { Legend: HeatmapLegend });
const HeatmapChartResponsiveInner = (props) => /* @__PURE__ */ jsx(HeatmapChartWithProvider, {
	...props,
	width: void 0,
	height: void 0
});
HeatmapChartResponsiveInner.displayName = "HeatmapChart";
const HeatmapChartResponsive = attachSubComponents(withResponsive(HeatmapChartResponsiveInner, { waitForSize: false }), { Legend: HeatmapLegend });
export { HeatmapChart as HeatmapChartUnresponsive, HeatmapChartResponsive as default };

//# sourceMappingURL=heatmap-chart.js.map