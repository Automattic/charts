let _automattic_number_formatters = require("@automattic/number-formatters");
let _wordpress_i18n = require("@wordpress/i18n");
let react = require("react");
const require_use_global_charts_context = require("../../../providers/chart-context/hooks/use-global-charts-context.cjs");
const require_format_data_point_value = require("../../../utils/format-data-point-value.cjs");
// src/components/legend/hooks/use-chart-legend-items.ts
/**
* Names the comparison: the `comparisonItem` string, or "Comparison period".
*
* @param comparisonItem - The legend's `comparisonItem` option.
* @return The label.
*/
function getComparisonItemLabel(comparisonItem) {
	return typeof comparisonItem === "string" && comparisonItem ? comparisonItem : (0, _wordpress_i18n.__)("Comparison period", "jetpack-charts");
}
/**
* Wraps `getElementStyles` so a swatch takes the color given for its series.
* @param getElementStyles - Function to get element styles
* @param seriesColors     - Each series' swatch color, by index
* @return Element styles with the given color
*/
function withSeriesColors(getElementStyles, seriesColors) {
	return (params) => {
		const styles = getElementStyles(params);
		return {
			...styles,
			color: seriesColors[params.index] ?? styles.color
		};
	};
}
/**
* Formats the value for a data point based on its type and display preference
* @param point              - The data point to format
* @param showValues         - Whether to show values or return empty string
* @param legendValueDisplay - What type of value to display
* @return Formatted value string
*/
function formatPointValue(point, showValues, legendValueDisplay = "percentage") {
	if (!showValues || legendValueDisplay === "none") return "";
	if ("percentage" in point) return require_format_data_point_value.formatDataPointValue(point, legendValueDisplay);
	if ("value" in point) return point.value !== null ? (0, _automattic_number_formatters.formatNumber)(point.value) : "";
	return "";
}
/**
* Applies glyph configuration to a legend item if needed
* @param baseItem    - The base legend item
* @param withGlyph   - Whether to include glyph rendering
* @param glyph       - Glyph component from theme
* @param renderGlyph - Custom glyph render function
* @param glyphSize   - Size of the glyph
* @return The legend item with glyph configuration applied if applicable
*/
function applyGlyphToLegendItem(baseItem, withGlyph, glyph, renderGlyph, glyphSize) {
	if (withGlyph) {
		const glyphToUse = glyph || renderGlyph;
		if (glyphToUse) return {
			...baseItem,
			glyphSize,
			renderGlyph: glyphToUse
		};
	}
	return baseItem;
}
/**
* Buckets series by their `group`, preserving first-appearance order. Series with no group — or a
* group value unique to them — end up in a bucket of their own. Whether a multi-series bucket then
* collapses to a single legend item is decided by the caller: with `collapseGroups` on, every
* multi-member bucket collapses, and the comparison pattern only decides which member represents it.
* @param seriesData - The series data to group
* @return Ordered groups, each holding its member series with their original indices
*/
function groupSeriesForLegend(seriesData) {
	const groups = [];
	const groupIndexByKey = /* @__PURE__ */ new Map();
	seriesData.forEach((series, index) => {
		const member = {
			series,
			index
		};
		const key = series.group;
		if (key === void 0) {
			groups.push([member]);
			return;
		}
		const existing = groupIndexByKey.get(key);
		if (existing === void 0) {
			groupIndexByKey.set(key, groups.length);
			groups.push([member]);
		} else groups[existing].push(member);
	});
	return groups;
}
/**
* Builds a single legend item from a representative series, tagging it with the series it controls
* @param member           - The series (with its original index) that provides the label/colour
* @param seriesLabels     - Every series label this item toggles (grouped) or just its own
* @param getElementStyles - Function to get element styles
* @param showValues       - Whether to show values in legend
* @param withGlyph        - Whether to include glyph rendering
* @param glyphSize        - Size of the glyph
* @param renderGlyph      - Component to render the glyph
* @param legendShape      - The shape type for legend items (string literal or React component)
* @return The processed legend item
*/
function buildSeriesLegendItem(member, seriesLabels, getElementStyles, showValues, withGlyph, glyphSize, renderGlyph, legendShape) {
	const { color, glyph, shapeStyles } = getElementStyles({
		data: member.series,
		index: member.index,
		legendShape
	});
	return applyGlyphToLegendItem({
		label: member.series.label,
		value: showValues ? member.series.data?.length?.toString() || "0" : "",
		color,
		shapeStyle: shapeStyles,
		seriesLabels
	}, withGlyph, glyph, renderGlyph, glyphSize);
}
/**
* Processes SeriesData into legend items. Every series keeps its own legend entry unless
* `collapseGroups` is set, in which case series sharing a `group` collapse to one item labelled by
* the group's primary (its first non-comparison member).
* @param seriesData       - The series data to process
* @param getElementStyles - Function to get element styles
* @param showValues       - Whether to show values in legend
* @param withGlyph        - Whether to include glyph rendering
* @param glyphSize        - Size of the glyph
* @param collapseGroups   - Whether series sharing a group collapse to a single item
* @param renderGlyph      - Component to render the glyph
* @param legendShape      - The shape type for legend items (string literal or React component)
* @return Array of processed legend items
*/
function processSeriesData(seriesData, getElementStyles, showValues, withGlyph, glyphSize, collapseGroups, renderGlyph, legendShape) {
	const buildItem = (member, seriesLabels) => buildSeriesLegendItem(member, seriesLabels, getElementStyles, showValues, withGlyph, glyphSize, renderGlyph, legendShape);
	if (!collapseGroups) return seriesData.map((series, index) => buildItem({
		series,
		index
	}, [series.label]));
	return groupSeriesForLegend(seriesData).flatMap((members) => {
		if (members.length > 1) {
			const primary = members.find(({ series }) => series.options?.type !== "comparison") ?? members[0];
			const seriesLabels = [primary.series.label, ...members.filter((member) => member !== primary).map(({ series }) => series.label)];
			return [buildItem(primary, seriesLabels)];
		}
		return members.map((member) => buildItem(member, [member.series.label]));
	});
}
/**
* Builds the static item that names the comparison overlay, styled like its first series.
* Skipped when a comparison series already has an item of its own, so nothing is listed twice.
* @param seriesData       - The series data to search for a comparison series
* @param items            - The legend items already built from the series
* @param label            - The item label
* @param getElementStyles - Function to get element styles
* @param legendShape      - The shape type for legend items (string literal or React component)
* @return The legend item, or null when it would add nothing
*/
function buildComparisonLegendItem(seriesData, items, label, getElementStyles, legendShape) {
	const itemLabels = new Set(items.map((item) => item.label));
	const index = seriesData.findIndex((series) => series.options?.type === "comparison" && !itemLabels.has(series.label));
	if (index === -1) return null;
	const { color, shapeStyles } = getElementStyles({
		data: seriesData[index],
		index,
		legendShape
	});
	return {
		label,
		color,
		shapeStyle: shapeStyles,
		interactive: false
	};
}
/**
* Builds one static item per comparison series folded into another series' item, named after
* that item and styled like the comparison series itself.
* @param seriesData       - The series data to search for comparison series
* @param items            - The legend items already built from the series
* @param formatLabel      - Names an item after the label of the item it was folded into
* @param getElementStyles - Function to get element styles
* @param legendShape      - The shape type for legend items (string literal or React component)
* @return The legend items, in series order
*/
function buildPerSeriesComparisonItems(seriesData, items, formatLabel, getElementStyles, legendShape) {
	return seriesData.flatMap((series, index) => {
		const owner = items.find((item) => item.seriesLabels?.includes(series.label));
		if (series.options?.type !== "comparison" || !owner || owner.seriesLabels?.[0] === series.label) return [];
		const { color, shapeStyles } = getElementStyles({
			data: series,
			index,
			legendShape
		});
		return [{
			label: formatLabel(owner.label),
			color,
			shapeStyle: shapeStyles,
			interactive: false,
			describesSeries: series.label
		}];
	});
}
/**
* Processes point data into legend items
* @param pointData          - The point data to process
* @param getElementStyles   - Function to get element styles
* @param showValues         - Whether to show values in legend
* @param legendValueDisplay - What type of value to display
* @param withGlyph          - Whether to include glyph rendering
* @param glyphSize          - Size of the glyph
* @param renderGlyph        - Component to render the glyph
* @param legendShape        - The shape type for legend items (string literal or React component)
* @return Array of processed legend items
*/
function processPointData(pointData, getElementStyles, showValues, legendValueDisplay, withGlyph, glyphSize, renderGlyph, legendShape) {
	const mapper = (point, index) => {
		const { color, glyph, shapeStyles } = getElementStyles({
			data: point,
			index,
			legendShape
		});
		return applyGlyphToLegendItem({
			label: point.label,
			value: formatPointValue(point, showValues, legendValueDisplay),
			color,
			shapeStyle: shapeStyles
		}, withGlyph, glyph, renderGlyph, glyphSize);
	};
	return pointData.map(mapper);
}
/**
* Hook to transform chart data into legend items
* @param data        - The chart data to transform
* @param options     - Configuration options for legend generation
* @param legendShape - The shape type for legend items (string literal or React component)
* @return Array of legend items ready for display
*/
function useChartLegendItems(data, options = {}, legendShape) {
	const { showValues = false, legendValueDisplay = "percentage", withGlyph = false, glyphSize = 8, collapseGroups = false, comparisonItem = false, comparisonSeriesItems, seriesColors, renderGlyph } = options;
	const { getElementStyles: getSeriesStyles } = require_use_global_charts_context.useGlobalChartsContext();
	return (0, react.useMemo)(() => {
		if (!data || !Array.isArray(data) || data.length === 0) return [];
		if ("data" in data[0]) {
			const seriesData = data;
			const getElementStyles = seriesColors ? withSeriesColors(getSeriesStyles, seriesColors) : getSeriesStyles;
			const items = processSeriesData(seriesData, getElementStyles, showValues, withGlyph, glyphSize, collapseGroups, renderGlyph, legendShape);
			if (comparisonSeriesItems) return [...items, ...buildPerSeriesComparisonItems(seriesData, items, comparisonSeriesItems, getElementStyles, legendShape)];
			const comparison = comparisonItem ? buildComparisonLegendItem(seriesData, items, getComparisonItemLabel(comparisonItem), getElementStyles, legendShape) : null;
			return comparison ? [...items, comparison] : items;
		}
		return processPointData(data, getSeriesStyles, showValues, legendValueDisplay, withGlyph, glyphSize, renderGlyph, legendShape);
	}, [
		data,
		getSeriesStyles,
		showValues,
		legendValueDisplay,
		withGlyph,
		glyphSize,
		collapseGroups,
		comparisonItem,
		comparisonSeriesItems,
		seriesColors,
		renderGlyph,
		legendShape
	]);
}
exports.getComparisonItemLabel = getComparisonItemLabel;
exports.useChartLegendItems = useChartLegendItems;

//# sourceMappingURL=use-chart-legend-items.cjs.map