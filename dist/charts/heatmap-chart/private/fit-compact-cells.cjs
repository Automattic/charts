const require_column_groups = require("./column-groups.cjs");
// src/charts/heatmap-chart/private/fit-compact-cells.ts
/**
* Largest whole-pixel square cell, and the band count giving it, for a compact grid in a box.
*
* @param input - The box, the grid's layout, and its fixed gaps and label sizes.
* @return The fit; one band at `minCellSize` when no band count reaches it.
*/
const fitCompactCells = (input) => {
	const { width, height, layout, rows, cellGap, groupGap, minCellSize } = input;
	const columns = layout.columns.length;
	if (columns === 0 || rows === 0) return {
		bands: 1,
		cellSize: minCellSize
	};
	const maxBands = Math.max(1, layout.groups.length);
	const labelHeights = (input.columnLabelHeight ?? 0) + (input.groupLabelHeight ?? 0);
	const bandTracks = (input.columnLabelHeight === null ? 0 : 1) + rows + (input.groupLabelHeight === null ? 0 : 1);
	let best = null;
	for (let target = 1; target <= maxBands; target++) {
		const wrapped = target > 1 ? require_column_groups.wrapColumnGroups(layout, target) : null;
		const { bands } = wrapped ?? layout;
		const cellColumns = wrapped ? wrapped.slotSpans.reduce((sum, span) => sum + span, 0) : columns;
		const gapTracks = wrapped ? wrapped.slotSpans.length - 1 : layout.columns.filter((column) => column.gapBefore).length;
		const columnTracks = 1 + cellColumns + gapTracks;
		const byWidth = (width - input.rowLabelWidth - gapTracks * groupGap - (columnTracks - 1) * cellGap) / cellColumns;
		const rowTracks = bands * bandTracks + (bands - 1);
		const byHeight = (height - (bands * labelHeights + (bands - 1) * groupGap + (rowTracks - 1) * cellGap)) / (bands * rows);
		const cellSize = Math.floor(Math.min(byWidth, byHeight));
		if (cellSize >= minCellSize && (!best || cellSize > best.cellSize)) best = {
			bands,
			cellSize
		};
	}
	return best ?? {
		bands: 1,
		cellSize: minCellSize
	};
};
exports.fitCompactCells = fitCompactCells;

//# sourceMappingURL=fit-compact-cells.cjs.map