let react = require("react");
const require_constants = require("../constants.cjs");
const require_category = require("./category.cjs");
const require_overlap_bars = require("./overlap-bars.cjs");
const require_stack_layout = require("./stack-layout.cjs");
const require_value_domain = require("./value-domain.cjs");
// src/charts/bar-chart/private/use-bar-slots.ts
/**
* Lays out the visible series in slots: overlap layers primaries and comparisons in two, stacked puts every primary in one and sums the comparisons into a bar in a second.
*
* @param layout               - How the chart places its series in a category.
* @param seriesWithVisibility - Every series, with its index and whether it is visible.
* @return The slots, or undefined for a grouped layout.
*/
function useBarSlots(layout, seriesWithVisibility) {
	return (0, react.useMemo)(() => {
		if (layout === "grouped") return;
		const visible = seriesWithVisibility.filter(({ isVisible }) => isVisible);
		if (layout === "stacked") {
			const primaries = visible.filter(({ series }) => !require_overlap_bars.isComparisonSeries(series));
			const visibleGroups = new Set(primaries.map(({ series }) => series.group));
			const hiddenGroups = new Set(seriesWithVisibility.flatMap(({ series, isVisible }) => isVisible || require_overlap_bars.isComparisonSeries(series) ? [] : [series.group]));
			const comparisons = seriesWithVisibility.filter(({ series }) => require_overlap_bars.isComparisonSeries(series) && (visibleGroups.has(series.group) || !hiddenGroups.has(series.group)));
			const total = primaries.length && comparisons.length ? {
				series: require_stack_layout.getComparisonTotalSeries(comparisons.map(({ series }) => series), require_constants.COMPARISON_TOTAL_KEY),
				index: comparisons[0].index
			} : void 0;
			const entries = [...primaries, ...total ? [total] : []].map(({ series, index }) => ({
				series,
				index
			}));
			const slotKeys = total ? [require_overlap_bars.PRIMARY_SLOT, require_overlap_bars.COMPARISON_SLOT] : [require_overlap_bars.PRIMARY_SLOT];
			const slotOf = (key) => total && key === total.series.label ? require_overlap_bars.COMPARISON_SLOT : require_overlap_bars.PRIMARY_SLOT;
			return {
				kind: "stacked",
				stack: require_stack_layout.getStackLayout(primaries.map(({ series }) => series), total && {
					key: total.series.label,
					series: comparisons.map(({ series }) => series)
				}),
				entries,
				keys: entries.map(({ series }) => series.label),
				slotKeys,
				slotOf,
				thicknessOf: () => 1,
				positions: getStopPositions(entries, slotKeys, slotOf)
			};
		}
		const placements = require_overlap_bars.getOverlapPlacements(visible.map(({ series }) => series));
		const placed = visible.map(({ series, index }, position) => ({
			entry: {
				series,
				index
			},
			placement: placements[position]
		})).sort((a, b) => a.placement.layer - b.placement.layer);
		const entries = placed.map(({ entry }) => entry);
		const placementByKey = new Map(placed.map(({ entry, placement }) => [entry.series.label, placement]));
		const slotOf = (key) => placementByKey.get(key)?.slot ?? "primary";
		const thicknessOf = (key) => placementByKey.get(key)?.thickness ?? 1;
		const hasPrimaries = seriesWithVisibility.some(({ series }) => series.options?.type !== "comparison");
		const showsComparisons = entries.some(({ series }) => slotOf(series.label) === require_overlap_bars.COMPARISON_SLOT);
		const slotKeys = [...hasPrimaries ? [require_overlap_bars.PRIMARY_SLOT] : [], ...showsComparisons ? [require_overlap_bars.COMPARISON_SLOT] : []];
		return {
			kind: "overlap",
			entries,
			keys: entries.map(({ series }) => series.label),
			slotKeys,
			slotOf,
			thicknessOf,
			positions: getStopPositions(entries, slotKeys, slotOf)
		};
	}, [layout, seriesWithVisibility]);
}
/**
* Lists a stop for every slot at every category that slot draws a bar at, category by category.
*
* @param entries  - The visible series, back to front.
* @param slotKeys - The slots, in band order.
* @param slotOf   - The slot a series sits in.
* @return The positions, in keyboard order.
*/
function getStopPositions(entries, slotKeys, slotOf) {
	const categories = /* @__PURE__ */ new Map();
	entries.forEach(({ series }) => {
		series.data.forEach((datum, dataPointIndex) => {
			const key = require_category.categoryKey(datum);
			const slots = categories.get(key) ?? /* @__PURE__ */ new Map();
			categories.set(key, slots);
			if (!require_value_domain.isBarRendered(datum)) return;
			const slotKey = slotOf(series.label);
			slots.set(slotKey, {
				slotKey,
				key: series.label,
				datum,
				dataPointIndex
			});
		});
	});
	const ordered = [...categories.values()].filter((slots) => slots.size > 0);
	if (ordered.every((slots) => [...slots.values()].every(({ datum }) => datum.label == null && datum.date))) {
		const time = (slots) => [...slots.values()][0].datum.date?.getTime() ?? 0;
		ordered.sort((a, b) => time(a) - time(b));
	}
	return ordered.flatMap((slots) => slotKeys.flatMap((slotKey) => {
		const position = slots.get(slotKey);
		return position ? [position] : [];
	}));
}
/**
* Every bar at a category, each with its own data point index, the keyboard stop last.
*
* @param entries  - The visible series.
* @param category - The data point naming the category.
* @param stopKey  - The series the keyboard stop is on.
* @return The category's bars; the last one shown becomes the tooltip's nearest datum.
*/
function membersAt(entries, category, stopKey) {
	const members = entries.flatMap(({ series }) => {
		const index = series.data.findIndex((point) => require_category.isSameCategory(point, category));
		return index === -1 ? [] : [{
			key: series.label,
			datum: series.data[index],
			index
		}];
	});
	return [...members.filter(({ key }) => key !== stopKey), ...members.filter(({ key }) => key === stopKey)];
}
/**
* The slot a keyboard index selects, and every bar at its category.
*
* @param slots         - The overlap or stacked slots.
* @param selectedIndex - The keyboard index into `slots.positions`.
* @return The selected slot, or undefined when nothing is selected or drawn there.
*/
function getSelectedSlot(slots, selectedIndex) {
	const position = selectedIndex === void 0 ? void 0 : slots?.positions[selectedIndex];
	if (!slots || !position) return;
	const { slotKey, key: stopKey, datum: category } = position;
	const members = membersAt(slots.entries, category, stopKey);
	const slotBars = members.filter(({ key, datum }) => require_value_domain.isBarRendered(datum) && slots.slotOf(key) === slotKey);
	return {
		data: slotBars.map(({ datum }) => datum),
		slotKey,
		thickness: Math.max(...slotBars.map(({ key }) => slots.thicknessOf(key))),
		members,
		...slots.kind === "stacked" && { valueExtent: slots.stack.extentAt(category, stopKey) }
	};
}
exports.getSelectedSlot = getSelectedSlot;
exports.membersAt = membersAt;
exports.useBarSlots = useBarSlots;

//# sourceMappingURL=use-bar-slots.cjs.map