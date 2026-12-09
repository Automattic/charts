const require_warn_once = require("../../../utils/warn-once.cjs");
// src/charts/heatmap-chart/private/column-groups.ts
const isSpan = (span) => Number.isInteger(span) && span > 0;
/**
* Validates column groups and lays them over the columns.
*
* @param groups      - Groups as passed to the chart.
* @param columnCount - Number of data columns.
* @param firstLine   - Grid column line of the first data column.
* @return Grid column lines for every column and group; no groups when the input was unusable.
*/
const resolveColumnGroups = (groups, columnCount, firstLine) => {
	const ungrouped = () => ({
		columns: Array.from({ length: columnCount }, (_, index) => ({
			line: firstLine + index,
			band: 0,
			gapBefore: false
		})),
		groups: [],
		bands: 1
	});
	if (!groups || groups.length === 0 || columnCount === 0) return ungrouped();
	const spans = groups.map((group) => group.span);
	const total = spans.reduce((sum, span) => sum + span, 0);
	if (!spans.every(isSpan) || total > columnCount) {
		require_warn_once.warnOnce(`heatmap:columnGroups:${JSON.stringify(spans)}:${columnCount}`, `columnGroups spans ${JSON.stringify(spans)} must be positive integers that fit the ${columnCount} columns, so no groups are drawn.`);
		return ungrouped();
	}
	const columns = [];
	const laidOut = [];
	let line = firstLine;
	groups.forEach((group, groupIndex) => {
		if (groupIndex > 0) line += 1;
		laidOut.push({
			...group,
			line,
			band: 0
		});
		for (let offset = 0; offset < group.span; offset++) {
			columns.push({
				line,
				band: 0,
				gapBefore: groupIndex > 0 && offset === 0,
				group: groupIndex
			});
			line += 1;
		}
	});
	while (columns.length < columnCount) {
		columns.push({
			line,
			band: 0,
			gapBefore: false
		});
		line += 1;
	}
	return {
		columns,
		groups: laidOut,
		bands: 1
	};
};
/**
* Wraps the groups onto bands of equal group count, each band starting back at
* the first data line so the groups line up in slots down the bands.
*
* @param layout - The unwrapped layout from `resolveColumnGroups`.
* @param bands  - Bands to aim for; the groups split as evenly as whole bands allow.
* @return The wrapped layout, or null when there is nothing to wrap: one band, one group, or a column outside every group.
*/
const wrapColumnGroups = (layout, bands) => {
	const { columns, groups } = layout;
	if (bands < 2 || groups.length < 2 || columns.some((column) => column.group === void 0)) return null;
	const perBand = Math.ceil(groups.length / bands);
	const slotSpans = Array(perBand).fill(0);
	groups.forEach((group, index) => {
		const slot = index % perBand;
		slotSpans[slot] = Math.max(slotSpans[slot], group.span);
	});
	const slotLines = [];
	let line = columns[0].line;
	slotSpans.forEach((span, slot) => {
		if (slot > 0) line += 1;
		slotLines.push(line);
		line += span;
	});
	const wrappedGroups = groups.map((group, index) => ({
		...group,
		line: slotLines[index % perBand],
		band: Math.floor(index / perBand)
	}));
	return {
		columns: columns.map((column) => {
			const group = column.group;
			const offset = column.line - groups[group].line;
			return {
				...column,
				line: wrappedGroups[group].line + offset,
				band: wrappedGroups[group].band,
				gapBefore: offset === 0 && group % perBand > 0
			};
		}),
		groups: wrappedGroups,
		bands: Math.ceil(groups.length / perBand),
		slotSpans
	};
};
exports.resolveColumnGroups = resolveColumnGroups;
exports.wrapColumnGroups = wrapColumnGroups;

//# sourceMappingURL=column-groups.cjs.map