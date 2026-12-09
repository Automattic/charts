const require_runtime = require("../../../_virtual/_rolldown/runtime.cjs");
let _visx_group = require("@visx/group");
let _visx_legend = require("@visx/legend");
let _visx_scale = require("@visx/scale");
let _wordpress_i18n = require("@wordpress/i18n");
let _wordpress_ui = require("@wordpress/ui");
let clsx = require("clsx");
let react = require("react");
const require_chart_instance_context = require("../../../charts/private/chart-instance-context/chart-instance-context.cjs");
const require_use_text_truncation = require("../../../hooks/use-text-truncation.cjs");
const require_global_charts_provider = require("../../../providers/chart-context/global-charts-provider.cjs");
const require_use_global_charts_theme = require("../../../providers/chart-context/hooks/use-global-charts-theme.cjs");
const require_use_standalone_scope_class = require("../../../providers/chart-scope/use-standalone-scope-class.cjs");
const require_value_or_identity = require("../utils/value-or-identity.cjs");
const require_base_legend_module = require("./base-legend.module.scss.cjs");
let react_jsx_runtime = require("react/jsx-runtime");
clsx = require_runtime.__toESM(clsx, 1);
// src/components/legend/private/base-legend.tsx
const ALIGNMENT_TO_FLEX = {
	start: "flex-start",
	center: "center",
	end: "flex-end"
};
const LegendText = ({ text, textOverflow, maxWidth }) => {
	const isEllipsis = maxWidth != null && textOverflow === "ellipsis";
	const [textRef, isTruncated] = require_use_text_truncation.useTextTruncation(Boolean(isEllipsis));
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
		ref: textRef,
		className: (0, clsx.default)(require_base_legend_module["legend-item-text"], maxWidth != null && require_base_legend_module[`legend-item-text--${textOverflow}`]),
		style: { ...maxWidth != null && {
			maxWidth,
			minWidth: 0
		} },
		title: isEllipsis && isTruncated ? text : void 0,
		children: text
	});
};
const getLegendItemAriaLabel = (text, value, visible, interactive) => {
	const accessibleText = value != null && value !== "" ? (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n._x)("%1$s, %2$s", "legend item label and value", "jetpack-charts"), text, String(value)) : text;
	if (interactive) {
		if (visible) return (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n._x)("%s: visible. Toggle visibility.", "visible interactive legend item", "jetpack-charts"), accessibleText);
		return (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n._x)("%s: hidden. Toggle visibility.", "hidden interactive legend item", "jetpack-charts"), accessibleText);
	}
	if (visible) return;
	return (0, _wordpress_i18n.sprintf)((0, _wordpress_i18n._x)("%s: hidden", "hidden non-interactive legend item", "jetpack-charts"), accessibleText);
};
const BaseLegend = (0, react.forwardRef)(({ items: allItems, className, orientation = "horizontal", alignment = "center", shape = "rect", fill = require_value_or_identity.valueOrIdentityString, size = require_value_or_identity.valueOrIdentityString, labelFormat = require_value_or_identity.valueOrIdentity, labelTransform, itemStyles, itemClassName, labelStyles, labelClassName, shapeStyles, render, interactive = false, chartId }, ref) => {
	const { margin: itemMargin = "0", flexDirection: itemDirection = "row" } = itemStyles ?? {};
	const { justifyContent: labelJustifyContent = "flex-start", flex: labelFlex = "0 0 auto", margin: labelMargin = "0 4px", maxWidth, textOverflow = "wrap" } = labelStyles ?? {};
	const { width: shapeWidth = 16, height: shapeHeight = 16, margin: shapeMargin = "2px 4px 2px 0" } = shapeStyles ?? {};
	const theme = require_use_global_charts_theme.useGlobalChartsTheme();
	const context = (0, react.useContext)(require_global_charts_provider.GlobalChartsContext);
	const chartInstanceContext = (0, react.useContext)(require_chart_instance_context.ChartInstanceContext);
	const standaloneScopeClass = require_use_standalone_scope_class.useStandaloneScopeClass();
	const isSeriesVisible = (0, react.useCallback)((seriesLabel) => {
		if (chartInstanceContext?.isSeriesVisible) return chartInstanceContext.isSeriesVisible(seriesLabel);
		if (!chartId || !context) return true;
		return context.isSeriesVisible(chartId, seriesLabel);
	}, [
		chartId,
		chartInstanceContext,
		context
	]);
	const items = (0, react.useMemo)(() => allItems.filter((item) => item.interactive !== false || !item.describesSeries || isSeriesVisible(item.describesSeries)), [allItems, isSeriesVisible]);
	const domain = items.map((item) => item.label);
	const legendScale = (0, _visx_scale.scaleOrdinal)({
		domain,
		range: items.map((item) => item.color)
	});
	const defaultLabelTransform = (0, react.useCallback)(({ labelFormat: format }) => (datum, index) => ({
		datum,
		index,
		text: String(format(datum, index)),
		value: items[index].color
	}), [items]);
	const getShapeStyle = (0, react.useCallback)(({ index }) => items[index]?.shapeStyle, [items]);
	const handleLegendClick = (0, react.useCallback)((seriesLabels) => {
		if (interactive && chartId && context) {
			const representativeVisible = context.isSeriesVisible(chartId, seriesLabels[0]);
			seriesLabels.forEach((label) => context.setSeriesVisibility(chartId, label, !representativeVisible));
		}
	}, [
		interactive,
		chartId,
		context
	]);
	const createClickHandler = (0, react.useCallback)((seriesLabels, itemInteractive, onToggle) => {
		if (!itemInteractive) return;
		return onToggle ? () => onToggle() : () => handleLegendClick(seriesLabels);
	}, [handleLegendClick]);
	const createKeyDownHandler = (0, react.useCallback)((seriesLabels, itemInteractive, onToggle) => {
		if (!itemInteractive) return;
		const toggle = onToggle ?? (() => handleLegendClick(seriesLabels));
		return (event) => {
			if (event.key === "Enter" || event.key === " ") {
				event.preventDefault();
				if (!event.repeat) toggle();
			}
		};
	}, [handleLegendClick]);
	const flexAlignment = ALIGNMENT_TO_FLEX[alignment] ?? "center";
	const staticItemRole = interactive ? void 0 : "listitem";
	return render ? render(items) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_legend.LegendOrdinal, {
		scale: legendScale,
		domain,
		labelFormat,
		labelTransform: labelTransform ?? defaultLabelTransform,
		children: (labels) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_wordpress_ui.Stack, {
			ref,
			direction: orientation === "vertical" ? "column" : "row",
			gap: orientation === "vertical" ? "sm" : void 0,
			align: orientation === "vertical" ? flexAlignment : void 0,
			justify: orientation === "horizontal" ? flexAlignment : void 0,
			wrap: orientation === "horizontal" ? "wrap" : void 0,
			role: interactive ? void 0 : "list",
			className: (0, clsx.default)(standaloneScopeClass, require_base_legend_module.legend, orientation === "horizontal" && require_base_legend_module["legend--horizontal"], className),
			style: theme.legend?.containerStyles,
			children: labels.map((label, i) => {
				const matchedItem = items[i];
				const seriesLabels = matchedItem?.seriesLabels?.length ? matchedItem.seriesLabels : [label.text];
				const itemInteractive = interactive && matchedItem?.interactive !== false;
				const onToggle = itemInteractive ? matchedItem?.onToggle : void 0;
				const visible = matchedItem?.onToggle ? matchedItem.pressed : matchedItem?.interactive === false || isSeriesVisible(seriesLabels[0]);
				const handleClick = createClickHandler(seriesLabels, itemInteractive, onToggle);
				const handleKeyDown = createKeyDownHandler(seriesLabels, itemInteractive, onToggle);
				return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_visx_legend.LegendItem, {
					className: (0, clsx.default)("visx-legend-item", require_base_legend_module["legend-item"], itemInteractive && require_base_legend_module["legend-item--interactive"], !visible && require_base_legend_module["legend-item--inactive"], itemClassName),
					margin: itemMargin,
					flexDirection: orientation === "vertical" && alignment === "end" ? "row-reverse" : itemDirection,
					onClick: handleClick,
					onKeyDown: handleKeyDown,
					role: itemInteractive ? "button" : staticItemRole,
					tabIndex: itemInteractive ? 0 : void 0,
					"aria-pressed": itemInteractive ? visible : void 0,
					"aria-label": getLegendItemAriaLabel(label.text, matchedItem?.value, visible, itemInteractive),
					children: [items[i]?.renderGlyph ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("svg", {
						width: items[i]?.glyphSize * 2,
						height: items[i]?.glyphSize * 2,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_group.Group, { children: items[i]?.renderGlyph({
							key: `legend-glyph-${label.text}`,
							datum: {},
							index: i,
							color: fill(label),
							size: items[i]?.glyphSize,
							x: items[i]?.glyphSize,
							y: items[i]?.glyphSize
						}) })
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_legend.LegendShape, {
						shape,
						height: shapeHeight,
						width: shapeWidth,
						margin: shapeMargin,
						item: domain[i],
						itemIndex: i,
						label,
						fill,
						size,
						shapeStyle: getShapeStyle
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(_visx_legend.LegendLabel, {
						className: (0, clsx.default)("visx-legend-label", require_base_legend_module["legend-item-label"], labelClassName),
						style: {
							flex: labelFlex,
							margin: labelMargin,
							...theme.legend?.labelStyles
						},
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(_wordpress_ui.Stack, {
							align: "center",
							gap: "sm",
							justify: labelJustifyContent,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)(LegendText, {
								text: label.text,
								textOverflow,
								maxWidth
							}), matchedItem?.value != null && matchedItem.value !== "" && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
								className: require_base_legend_module["legend-item-value"],
								children: ["\xA0", matchedItem.value]
							})]
						})
					})]
				}, `legend-${label.text}-${i}`);
			})
		})
	});
});
exports.BaseLegend = BaseLegend;

//# sourceMappingURL=base-legend.cjs.map