const require_runtime = require("../../_virtual/_rolldown/runtime.cjs");
let _automattic_number_formatters = require("@automattic/number-formatters");
let _visx_tooltip = require("@visx/tooltip");
let _wordpress_i18n = require("@wordpress/i18n");
let clsx = require("clsx");
const require_index = require("../../vendor/fast-deep-equal/index.cjs");
let react = require("react");
let react_dom = require("react-dom");
const require_bounded_tooltip = require("../../components/tooltip/private/bounded-tooltip.cjs");
const require_use_isomorphic_layout_effect = require("../../hooks/use-isomorphic-layout-effect.cjs");
const require_global_charts_provider = require("../../providers/chart-context/global-charts-provider.cjs");
const require_use_chart_id = require("../../providers/chart-context/hooks/use-chart-id.cjs");
const require_use_chart_scope_element = require("../../providers/chart-scope/use-chart-scope-element.cjs");
const require_use_global_charts_context = require("../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_catalog_pointers = require("../../providers/chart-context/private/catalog-pointers.cjs");
const require_perceptual_color = require("../../providers/chart-context/private/perceptual-color.cjs");
const require_resolve_opaque_hex = require("../../providers/chart-context/private/resolve-opaque-hex.cjs");
const require_use_standalone_scope_class = require("../../providers/chart-scope/use-standalone-scope-class.cjs");
const require_create_composition = require("../../utils/create-composition.cjs");
const require_color_utils = require("../../utils/color-utils.cjs");
const require_resolve_css_var = require("../../utils/resolve-css-var.cjs");
const require_warn_once = require("../../utils/warn-once.cjs");
const require_center = require("../private/center/center.cjs");
const require_use_chart_children = require("../private/chart-composition/use-chart-children.cjs");
const require_chart_instance_context = require("../private/chart-instance-context/chart-instance-context.cjs");
const require_chart_layout = require("../private/chart-layout/chart-layout.cjs");
const require_label_text_color = require("../private/label-text-color.cjs");
const require_with_responsive = require("../private/with-responsive/with-responsive.cjs");
const require_heatmap_chart_module = require("./heatmap-chart.module.scss.cjs");
const require_use_heatmap_colors = require("./private/use-heatmap-colors.cjs");
const require_fit_compact_cells = require("./private/fit-compact-cells.cjs");
const require_heatmap_buckets = require("./private/heatmap-buckets.cjs");
const require_heatmap_scale = require("./private/heatmap-scale.cjs");
const require_heatmap_context = require("./private/heatmap-context.cjs");
const require_heatmap_legend = require("./private/heatmap-legend.cjs");
const require_column_groups = require("./private/column-groups.cjs");
const require_keyboard_navigation = require("./private/keyboard-navigation.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/charts/heatmap-chart/heatmap-chart.tsx
var import_fast_deep_equal = /* @__PURE__ */ require_runtime.__toESM(require_index.default, 1);
const CELL_VALUE_MODIFIER = {
	label: void 0,
	"label-inverse": require_heatmap_chart_module["heatmap-chart__cell-value--inverse"],
	black: require_heatmap_chart_module["heatmap-chart__cell-value--black"],
	white: require_heatmap_chart_module["heatmap-chart__cell-value--white"]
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
const withIncompleteNote = (text, partial) => partial ? (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n.__)("%s (incomplete)", "jetpack-charts"), text) : text;
const HeatmapChartInternal = ({ data, chartId: providedChartId, width = 0, height = 0, className, compact = false, fitCells = false, showValues, maxCellWidth, maxCellHeight, minCellWidth, minCellHeight, rowLabels = NO_ROW_LABELS, columnGroups, keyboardNavigation = "grid", ariaLabel, primaryColor, scale: valueScale = "linear", gap = "md", withTooltips = false, renderTooltip, tooltipStyle, children }) => {
	const chartId = require_use_chart_id.useChartId(providedChartId);
	const tooltipBoxStyle = tooltipStyle ? {
		...TOOLTIP_BOX_STYLE,
		...tooltipStyle
	} : TOOLTIP_BOX_STYLE;
	const { getElementStyles, theme } = require_use_global_charts_context.useGlobalChartsContext();
	const scopeElement = require_use_chart_scope_element.useChartScopeElement();
	const { heatmapChart: heatmapChartSettings } = theme;
	const { nonLegendChildren } = require_use_chart_children.useChartChildren(children, "HeatmapChart");
	const [selected, setSelected] = (0, react.useState)();
	const { tooltipOpen, tooltipLeft, tooltipTop, tooltipData, showTooltip, hideTooltip } = (0, _visx_tooltip.useTooltip)();
	const standaloneScopeClass = require_use_standalone_scope_class.useStandaloneScopeClass();
	const containerRef = (0, react.useRef)(null);
	const chartRef = (0, react.useRef)(null);
	const [labelRoles, setLabelRoles] = (0, react.useState)(null);
	const getTooltipOrigin = (0, react.useCallback)(() => chartRef.current?.getBoundingClientRect() ?? null, []);
	const { color: primaryColorHex } = getElementStyles({
		index: 0,
		overrideColor: primaryColor
	});
	const resolveAtScope = require_resolve_css_var.createCssVariableResolver(scopeElement);
	const chartBackgroundHex = require_resolve_opaque_hex.resolveOpaqueHex(require_catalog_pointers.CATALOG_POINTERS.background, resolveAtScope) ?? "#ffffff";
	const emptyCellHex = require_resolve_opaque_hex.resolveOpaqueHex(require_catalog_pointers.CATALOG_POINTERS.track, resolveAtScope);
	const primaryHex = require_color_utils.normalizeColorToHex(primaryColorHex);
	const scale = (0, react.useMemo)(() => require_color_utils.isValidHexColor(primaryHex) ? require_heatmap_scale.getHeatmapScale(primaryHex, chartBackgroundHex, emptyCellHex) : null, [
		primaryHex,
		chartBackgroundHex,
		emptyCellHex
	]);
	const fillVars = (0, react.useMemo)(() => ({
		"--a8c-charts-color-heatmap-primary": primaryColorHex,
		...scale && {
			"--a8c-charts-color-heatmap-low": scale.low,
			"--a8c-charts-color-heatmap-high": scale.high
		}
	}), [primaryColorHex, scale]);
	const cellTextColor = (intensity) => scale ? require_label_text_color.pickLabelTextColorForFill(require_perceptual_color.blendRgb(require_perceptual_color.hexToRgb(scale.high), require_perceptual_color.hexToRgb(scale.low), intensity), labelRoles, "label") : "label";
	require_use_isomorphic_layout_effect.useIsomorphicLayoutEffect(() => {
		if (!containerRef.current) return;
		const next = require_label_text_color.resolveLabelRoles(require_resolve_css_var.createCssVariableResolver(containerRef.current));
		setLabelRoles((previous) => (0, import_fast_deep_equal.default)(previous, next) ? previous : next);
	}, [
		data,
		className,
		primaryColorHex,
		chartBackgroundHex
	]);
	const values = (0, react.useMemo)(() => require_use_heatmap_colors.scaleValues(data), [data]);
	const extent = (0, react.useMemo)(() => require_use_heatmap_colors.getExtentOf(values), [values]);
	const buckets = (0, react.useMemo)(() => require_heatmap_buckets.getValueBuckets(values, extent, 5), [values, extent]);
	const logUnusable = valueScale === "log" && !require_use_heatmap_colors.canPlaceOnLogScale(extent);
	if (logUnusable) require_warn_once.warnOnce("heatmap:logScale", "The log scale needs every value above zero, so the cells keep their placement by distance.");
	const effectiveScale = logUnusable ? "linear" : valueScale;
	const placeOnScale = (0, react.useCallback)((value) => {
		if (effectiveScale === "buckets") return require_heatmap_buckets.getBucketedValue(value, buckets);
		if (effectiveScale === "log") return require_use_heatmap_colors.getLogValue(value, extent, 5);
		return require_use_heatmap_colors.getNormalizedValue(value, extent);
	}, [
		effectiveScale,
		extent,
		buckets
	]);
	const heatmapContext = (0, react.useMemo)(() => ({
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
	const groupLayout = (0, react.useMemo)(() => require_column_groups.resolveColumnGroups(columnGroups, columns, 2), [columnGroups, columns]);
	const { compactCellGap, compactCellSize, groupGap } = heatmapChartSettings;
	const drawValues = showValues ?? !compact;
	const hasColumnLabels = data.some((column) => Boolean(column.label));
	const hasGroups = groupLayout.groups.length > 0;
	const [fit, setFit] = (0, react.useState)(null);
	const hasSummary = data.some((column) => column.summary);
	const fitting = compact && fitCells && !hasSummary;
	if (fitCells && !fitting) require_warn_once.warnOnce("heatmap:fitCells", "fitCells applies only in compact mode without summary columns, so the cells keep their size.");
	require_use_isomorphic_layout_effect.useIsomorphicLayoutEffect(() => {
		const chart = chartRef.current;
		const grid = containerRef.current;
		if (!fitting || !chart || !grid) {
			setFit(null);
			return;
		}
		const measure = () => {
			const next = require_fit_compact_cells.fitCompactCells({
				...gridBox(chart, grid),
				layout: groupLayout,
				rows,
				cellGap: compactCellGap,
				groupGap,
				rowLabelWidth: largest(grid, `.${require_heatmap_chart_module["heatmap-chart__row-label"]}`, "offsetWidth"),
				columnLabelHeight: hasColumnLabels ? largest(grid, `.${require_heatmap_chart_module["heatmap-chart__col-label"]}`, "offsetHeight") : null,
				groupLabelHeight: hasGroups ? largest(grid, `.${require_heatmap_chart_module["heatmap-chart__group-label"]}`, "offsetHeight") : null,
				minCellSize: compactCellSize
			});
			setFit((previous) => (0, import_fast_deep_equal.default)(previous, next) ? previous : next);
		};
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(() => (0, react_dom.flushSync)(measure));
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
	const wrapped = (0, react.useMemo)(() => fit ? require_column_groups.wrapColumnGroups(groupLayout, fit.bands) : null, [fit, groupLayout]);
	const buildTooltipData = (0, react.useCallback)((columnIndex, rowIndex) => {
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
	const onChartBlur = (0, react.useCallback)(() => {
		setSelected(void 0);
		hideTooltip();
	}, [hideTooltip]);
	const isCellInert = (0, react.useCallback)((col, row) => {
		const cell = data[col]?.data[row];
		return cell?.hidden === true || cell?.placeholder === true;
	}, [data]);
	const blocks = (0, react.useMemo)(() => {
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
	const onChartKeyDown = (0, react.useCallback)((event) => {
		if (event.key === "Tab" || event.key === "Escape") {
			setSelected(void 0);
			hideTooltip();
			return;
		}
		if (!require_keyboard_navigation.isNavigationKey(event.key, keyboardNavigation)) return;
		event.preventDefault();
		const grid = {
			columns,
			rows,
			isInert: isCellInert
		};
		if (selected === void 0) {
			setSelected(keyboardNavigation === "calendar" ? require_keyboard_navigation.firstCalendarCell(grid, blocks) : require_keyboard_navigation.firstGridCell(grid));
			return;
		}
		const next = keyboardNavigation === "calendar" ? require_keyboard_navigation.stepCalendarCell(grid, blocks, selected, event.key) : require_keyboard_navigation.stepGridCell(grid, selected, event.key);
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
	const handleCellMouseMove = (0, react.useCallback)((event) => {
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
	const getCellElement = (0, react.useCallback)((col, row) => typeof document !== "undefined" ? document.getElementById(`${chartId}-cell-${col}-${row}`) : null, [chartId]);
	const handleCellMouseLeave = (0, react.useCallback)(() => {
		if (withTooltips && selected === void 0) hideTooltip();
	}, [
		withTooltips,
		selected,
		hideTooltip
	]);
	(0, react.useEffect)(() => {
		if (selected && (selected.column >= columns || selected.row >= rows)) setSelected(void 0);
	}, [
		selected,
		columns,
		rows
	]);
	(0, react.useEffect)(() => {
		if (selected === void 0) return;
		getCellElement(selected.column, selected.row)?.scrollIntoView?.({
			block: "nearest",
			inline: "nearest"
		});
	}, [selected, getCellElement]);
	(0, react.useEffect)(() => {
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
	const defaultRenderTooltip = (0, react.useCallback)((info) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: withIncompleteNote(cellName(info), info.partial) }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", { children: info.value === null ? (0, _wordpress_i18n.__)("No data", "jetpack-charts") : (0, _automattic_number_formatters.formatNumber)(info.value) })] }), []);
	if (!columns || !rows) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_center.Center, {
		className: (0, clsx.default)("heatmap-chart", require_heatmap_chart_module["heatmap-chart"], className),
		style: {
			width: width || void 0,
			height: height || void 0
		},
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
			className: require_heatmap_chart_module["heatmap-chart__empty"],
			children: (0, _wordpress_i18n.__)("No data available", "jetpack-charts")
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
			[require_heatmap_chart_module["heatmap-chart__gap-start"]]: columnIndex > 0 && !data[columnIndex - 1]?.summary,
			[require_heatmap_chart_module["heatmap-chart__gap-end"]]: columnIndex < columns - 1 && !data[columnIndex + 1]?.summary
		};
	};
	const activeDescendant = selected ? `${chartId}-cell-${selected.column}-${selected.row}` : void 0;
	const heightCapped = !compact && Boolean(maxCellHeight);
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_heatmap_context.HeatmapContext.Provider, {
		value: heatmapContext,
		children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_chart_instance_context.ChartInstanceContext.Provider, {
			value: { chartId },
			children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(require_chart_layout.ChartLayout, {
				legendPosition: "bottom",
				legendChildren: [],
				trailingContent: nonLegendChildren,
				gap,
				rootRef: chartRef,
				className: (0, clsx.default)("heatmap-chart", require_heatmap_chart_module["heatmap-chart"], className, { [require_heatmap_chart_module["heatmap-chart--height-capped"]]: heightCapped }),
				style: {
					width: width || void 0,
					height: height || void 0
				},
				"data-chart-id": `heatmap-chart-${chartId}`,
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					ref: containerRef,
					role: "grid",
					"aria-label": ariaLabel ?? (0, _wordpress_i18n.__)("Heatmap chart", "jetpack-charts"),
					"aria-rowcount": rows,
					"aria-colcount": columns,
					"aria-activedescendant": activeDescendant,
					tabIndex: 0,
					onBlur: onChartBlur,
					onKeyDown: onChartKeyDown,
					className: (0, clsx.default)(require_heatmap_chart_module["heatmap-chart__grid"], {
						[require_heatmap_chart_module["heatmap-chart__grid--compact"]]: compact,
						[require_heatmap_chart_module["heatmap-chart__grid--flex-gaps"]]: compact && hasGroups,
						[require_heatmap_chart_module["heatmap-chart__grid--height-capped"]]: heightCapped
					}),
					style: gridStyle,
					children: [
						hasColumnLabels && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							role: "row",
							"aria-hidden": "true",
							className: require_heatmap_chart_module["heatmap-chart__row"],
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { style: {
								gridColumn: 1,
								gridRow: labelRowOf(0)
							} }), data.map((column, columnIndex) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								style: {
									gridColumn: columnLine(columnIndex),
									gridRow: labelRowOf(bandOf(columnIndex))
								},
								className: (0, clsx.default)(require_heatmap_chart_module["heatmap-chart__col-label"], {
									[require_heatmap_chart_module["heatmap-chart__col-label--summary"]]: column.summary,
									...summaryGaps(columnIndex)
								}),
								children: column.label
							}, `col-${columnIndex}`))]
						}),
						Array.from({ length: rows }).map((_row, rowIndex) => {
							const labelVisible = !compact || rowIndex % 2 === 0;
							return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								role: "row",
								"aria-rowindex": rowIndex + 1,
								className: require_heatmap_chart_module["heatmap-chart__row"],
								children: [Array.from({ length: bands }).map((_band, band) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									className: require_heatmap_chart_module["heatmap-chart__row-label"],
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
									if (cell?.hidden) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										"aria-hidden": "true",
										style: placement,
										className: (0, clsx.default)(require_heatmap_chart_module["heatmap-chart__cell"], require_heatmap_chart_module["heatmap-chart__cell--hidden"])
									}, `cell-${columnIndex}-${rowIndex}`);
									if (cell?.placeholder) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										"aria-hidden": "true",
										style: placement,
										className: (0, clsx.default)(require_heatmap_chart_module["heatmap-chart__cell"], require_heatmap_chart_module["heatmap-chart__cell--placeholder"])
									}, `cell-${columnIndex}-${rowIndex}`);
									const value = cell?.value ?? null;
									const present = require_use_heatmap_colors.isPresent(value);
									const info = buildTooltipData(columnIndex, rowIndex);
									const partial = info.partial === true;
									if (column.summary) {} else if (partial) {}
									const filled = present && !partial && !column.summary && !require_use_heatmap_colors.isEmptyValue(value, extent);
									const normalized = filled ? placeOnScale(value) : 0;
									const valueLabel = info.value === null ? (0, _wordpress_i18n.__)("No data", "jetpack-charts") : (0, _automattic_number_formatters.formatNumber)(info.value);
									const accessibleLabel = withIncompleteNote(`${cellName(info)}: ${valueLabel}`, partial);
									return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										id: `${chartId}-cell-${columnIndex}-${rowIndex}`,
										role: "gridcell",
										tabIndex: -1,
										"aria-colindex": columnIndex + 1,
										"aria-label": accessibleLabel,
										"data-column": columnIndex,
										"data-row": rowIndex,
										className: (0, clsx.default)(require_heatmap_chart_module["heatmap-chart__cell"], {
											[require_heatmap_chart_module["heatmap-chart__cell--filled"]]: filled,
											[require_heatmap_chart_module["heatmap-chart__cell--summary"]]: column.summary,
											[require_heatmap_chart_module["heatmap-chart__cell--partial"]]: partial,
											...summaryGaps(columnIndex),
											[require_heatmap_chart_module["heatmap-chart__cell--selected"]]: selected?.column === columnIndex && selected?.row === rowIndex
										}),
										style: {
											...placement,
											...filled ? { "--a8c-charts-heatmap-cell-intensity": normalized } : {}
										},
										onMouseMove: handleCellMouseMove,
										onMouseLeave: handleCellMouseLeave,
										children: (drawValues || column.summary) && present && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
											className: (0, clsx.default)(require_heatmap_chart_module["heatmap-chart__cell-value"], (filled || partial) && CELL_VALUE_MODIFIER[cellTextColor(normalized)]),
											children: (0, _automattic_number_formatters.formatNumberCompact)(value)
										})
									}, `cell-${columnIndex}-${rowIndex}`);
								})]
							}, `row-${rowIndex}`);
						}),
						hasGroups && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							role: "row",
							"aria-hidden": "true",
							className: require_heatmap_chart_module["heatmap-chart__row"],
							children: placed.groups.map((group, groupIndex) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: require_heatmap_chart_module["heatmap-chart__group-label"],
								style: {
									gridColumn: `${group.line} / span ${group.span}`,
									gridRow: dataRowOf(group.band, rows)
								},
								children: group.label
							}, `group-${groupIndex}`))
						})
					]
				}), withTooltips && tooltipOpen && tooltipData && /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_bounded_tooltip.BoundedTooltip, {
					top: tooltipTop,
					left: tooltipLeft,
					style: tooltipBoxStyle,
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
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
	if ((0, react.useContext)(require_global_charts_provider.GlobalChartsContext)) return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HeatmapChartInternal, { ...props });
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(require_global_charts_provider.GlobalChartsProvider, { children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HeatmapChartInternal, { ...props }) });
};
HeatmapChartWithProvider.displayName = "HeatmapChart";
const HeatmapChart = require_create_composition.attachSubComponents(HeatmapChartWithProvider, { Legend: require_heatmap_legend.HeatmapLegend });
const HeatmapChartResponsiveInner = (props) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(HeatmapChartWithProvider, {
	...props,
	width: void 0,
	height: void 0
});
HeatmapChartResponsiveInner.displayName = "HeatmapChart";
const HeatmapChartResponsive = require_create_composition.attachSubComponents(require_with_responsive.withResponsive(HeatmapChartResponsiveInner, { waitForSize: false }), { Legend: require_heatmap_legend.HeatmapLegend });
exports.HeatmapChartUnresponsive = HeatmapChart;
exports.default = HeatmapChartResponsive;

//# sourceMappingURL=heatmap-chart.cjs.map