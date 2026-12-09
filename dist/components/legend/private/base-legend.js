import { Group } from "@visx/group";
import { LegendItem, LegendLabel, LegendOrdinal, LegendShape } from "@visx/legend";
import { scaleOrdinal } from "@visx/scale";
import { _x, sprintf } from "@wordpress/i18n";
import { Stack } from "@wordpress/ui";
import clsx from "clsx";
import { forwardRef, useCallback, useContext, useMemo } from "react";
import { ChartInstanceContext } from "../../../charts/private/chart-instance-context/chart-instance-context.js";
import { useTextTruncation } from "../../../hooks/use-text-truncation.js";
import { GlobalChartsContext } from "../../../providers/chart-context/global-charts-provider.js";
import { useGlobalChartsTheme } from "../../../providers/chart-context/hooks/use-global-charts-theme.js";
import { useStandaloneScopeClass } from "../../../providers/chart-scope/use-standalone-scope-class.js";
import { valueOrIdentity, valueOrIdentityString } from "../utils/value-or-identity.js";
import base_legend_module_default from "./base-legend.module.scss.js";
import { jsx, jsxs } from "react/jsx-runtime";
// src/components/legend/private/base-legend.tsx
const ALIGNMENT_TO_FLEX = {
	start: "flex-start",
	center: "center",
	end: "flex-end"
};
const LegendText = ({ text, textOverflow, maxWidth }) => {
	const isEllipsis = maxWidth != null && textOverflow === "ellipsis";
	const [textRef, isTruncated] = useTextTruncation(Boolean(isEllipsis));
	return /* @__PURE__ */ jsx("span", {
		ref: textRef,
		className: clsx(base_legend_module_default["legend-item-text"], maxWidth != null && base_legend_module_default[`legend-item-text--${textOverflow}`]),
		style: { ...maxWidth != null && {
			maxWidth,
			minWidth: 0
		} },
		title: isEllipsis && isTruncated ? text : void 0,
		children: text
	});
};
const getLegendItemAriaLabel = (text, value, visible, interactive) => {
	const accessibleText = value != null && value !== "" ? sprintf(_x("%1$s, %2$s", "legend item label and value", "jetpack-charts"), text, String(value)) : text;
	if (interactive) {
		if (visible) return sprintf(_x("%s: visible. Toggle visibility.", "visible interactive legend item", "jetpack-charts"), accessibleText);
		return sprintf(_x("%s: hidden. Toggle visibility.", "hidden interactive legend item", "jetpack-charts"), accessibleText);
	}
	if (visible) return;
	return sprintf(_x("%s: hidden", "hidden non-interactive legend item", "jetpack-charts"), accessibleText);
};
const BaseLegend = forwardRef(({ items: allItems, className, orientation = "horizontal", alignment = "center", shape = "rect", fill = valueOrIdentityString, size = valueOrIdentityString, labelFormat = valueOrIdentity, labelTransform, itemStyles, itemClassName, labelStyles, labelClassName, shapeStyles, render, interactive = false, chartId }, ref) => {
	const { margin: itemMargin = "0", flexDirection: itemDirection = "row" } = itemStyles ?? {};
	const { justifyContent: labelJustifyContent = "flex-start", flex: labelFlex = "0 0 auto", margin: labelMargin = "0 4px", maxWidth, textOverflow = "wrap" } = labelStyles ?? {};
	const { width: shapeWidth = 16, height: shapeHeight = 16, margin: shapeMargin = "2px 4px 2px 0" } = shapeStyles ?? {};
	const theme = useGlobalChartsTheme();
	const context = useContext(GlobalChartsContext);
	const chartInstanceContext = useContext(ChartInstanceContext);
	const standaloneScopeClass = useStandaloneScopeClass();
	const isSeriesVisible = useCallback((seriesLabel) => {
		if (chartInstanceContext?.isSeriesVisible) return chartInstanceContext.isSeriesVisible(seriesLabel);
		if (!chartId || !context) return true;
		return context.isSeriesVisible(chartId, seriesLabel);
	}, [
		chartId,
		chartInstanceContext,
		context
	]);
	const items = useMemo(() => allItems.filter((item) => item.interactive !== false || !item.describesSeries || isSeriesVisible(item.describesSeries)), [allItems, isSeriesVisible]);
	const domain = items.map((item) => item.label);
	const legendScale = scaleOrdinal({
		domain,
		range: items.map((item) => item.color)
	});
	const defaultLabelTransform = useCallback(({ labelFormat: format }) => (datum, index) => ({
		datum,
		index,
		text: String(format(datum, index)),
		value: items[index].color
	}), [items]);
	const getShapeStyle = useCallback(({ index }) => items[index]?.shapeStyle, [items]);
	const handleLegendClick = useCallback((seriesLabels) => {
		if (interactive && chartId && context) {
			const representativeVisible = context.isSeriesVisible(chartId, seriesLabels[0]);
			seriesLabels.forEach((label) => context.setSeriesVisibility(chartId, label, !representativeVisible));
		}
	}, [
		interactive,
		chartId,
		context
	]);
	const createClickHandler = useCallback((seriesLabels, itemInteractive, onToggle) => {
		if (!itemInteractive) return;
		return onToggle ? () => onToggle() : () => handleLegendClick(seriesLabels);
	}, [handleLegendClick]);
	const createKeyDownHandler = useCallback((seriesLabels, itemInteractive, onToggle) => {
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
	return render ? render(items) : /* @__PURE__ */ jsx(LegendOrdinal, {
		scale: legendScale,
		domain,
		labelFormat,
		labelTransform: labelTransform ?? defaultLabelTransform,
		children: (labels) => /* @__PURE__ */ jsx(Stack, {
			ref,
			direction: orientation === "vertical" ? "column" : "row",
			gap: orientation === "vertical" ? "sm" : void 0,
			align: orientation === "vertical" ? flexAlignment : void 0,
			justify: orientation === "horizontal" ? flexAlignment : void 0,
			wrap: orientation === "horizontal" ? "wrap" : void 0,
			role: interactive ? void 0 : "list",
			className: clsx(standaloneScopeClass, base_legend_module_default.legend, orientation === "horizontal" && base_legend_module_default["legend--horizontal"], className),
			style: theme.legend?.containerStyles,
			children: labels.map((label, i) => {
				const matchedItem = items[i];
				const seriesLabels = matchedItem?.seriesLabels?.length ? matchedItem.seriesLabels : [label.text];
				const itemInteractive = interactive && matchedItem?.interactive !== false;
				const onToggle = itemInteractive ? matchedItem?.onToggle : void 0;
				const visible = matchedItem?.onToggle ? matchedItem.pressed : matchedItem?.interactive === false || isSeriesVisible(seriesLabels[0]);
				const handleClick = createClickHandler(seriesLabels, itemInteractive, onToggle);
				const handleKeyDown = createKeyDownHandler(seriesLabels, itemInteractive, onToggle);
				return /* @__PURE__ */ jsxs(LegendItem, {
					className: clsx("visx-legend-item", base_legend_module_default["legend-item"], itemInteractive && base_legend_module_default["legend-item--interactive"], !visible && base_legend_module_default["legend-item--inactive"], itemClassName),
					margin: itemMargin,
					flexDirection: orientation === "vertical" && alignment === "end" ? "row-reverse" : itemDirection,
					onClick: handleClick,
					onKeyDown: handleKeyDown,
					role: itemInteractive ? "button" : staticItemRole,
					tabIndex: itemInteractive ? 0 : void 0,
					"aria-pressed": itemInteractive ? visible : void 0,
					"aria-label": getLegendItemAriaLabel(label.text, matchedItem?.value, visible, itemInteractive),
					children: [items[i]?.renderGlyph ? /* @__PURE__ */ jsx("svg", {
						width: items[i]?.glyphSize * 2,
						height: items[i]?.glyphSize * 2,
						children: /* @__PURE__ */ jsx(Group, { children: items[i]?.renderGlyph({
							key: `legend-glyph-${label.text}`,
							datum: {},
							index: i,
							color: fill(label),
							size: items[i]?.glyphSize,
							x: items[i]?.glyphSize,
							y: items[i]?.glyphSize
						}) })
					}) : /* @__PURE__ */ jsx(LegendShape, {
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
					}), /* @__PURE__ */ jsx(LegendLabel, {
						className: clsx("visx-legend-label", base_legend_module_default["legend-item-label"], labelClassName),
						style: {
							flex: labelFlex,
							margin: labelMargin,
							...theme.legend?.labelStyles
						},
						children: /* @__PURE__ */ jsxs(Stack, {
							align: "center",
							gap: "sm",
							justify: labelJustifyContent,
							children: [/* @__PURE__ */ jsx(LegendText, {
								text: label.text,
								textOverflow,
								maxWidth
							}), matchedItem?.value != null && matchedItem.value !== "" && /* @__PURE__ */ jsxs("span", {
								className: base_legend_module_default["legend-item-value"],
								children: ["\xA0", matchedItem.value]
							})]
						})
					})]
				}, `legend-${label.text}-${i}`);
			})
		})
	});
});
export { BaseLegend };

//# sourceMappingURL=base-legend.js.map