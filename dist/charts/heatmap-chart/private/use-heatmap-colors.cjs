// src/charts/heatmap-chart/private/use-heatmap-colors.ts
const isPresent = (value) => value !== null && value !== void 0 && !isNaN(value);
/**
* Every value a cell reports, ascending. Roll-up columns stay out, since a
* summary on the scale would flatten every real cell, and so do cells that
* report nothing about the series.
*
* @param data - The heatmap columns
* @return The reported values, ascending
*/
const scaleValues = (data) => {
	const values = [];
	for (const column of data) {
		if (column.summary) continue;
		for (const cell of column.data) {
			if (cell.hidden || cell.placeholder || cell.partial || !isPresent(cell.value)) continue;
			values.push(cell.value);
		}
	}
	return values.sort((a, b) => a - b);
};
/**
* Get the min and max of an ascending value list, ignoring the zeros
* `isEmptyValue` paints as empty.
*
* @param values - The values from `scaleValues`
* @return Tuple of [min, max] values
*/
const getExtentOf = (values) => {
	const nonZero = values.filter((value) => value !== 0);
	if (!nonZero.length) return [0, 0];
	const min = nonZero[0];
	const max = nonZero[nonZero.length - 1];
	return [min, min < 0 && nonZero.length < values.length ? Math.max(max, 0) : max];
};
/**
* Whether a value paints as an empty cell: a zero in data with no negatives
* counts nothing, so it must not look like the lowest step of activity.
*
* @param value  - The cell value
* @param extent - The extent from `getValueExtent`
* @return True when the cell takes the empty-cell color
*/
const isEmptyValue = (value, extent) => value === 0 && extent[0] >= 0;
/**
* Place a value by its distance from the extent's ends rather than its rank.
* A flat extent maps to 1, since every cell is equally the highest.
*
* @param value  - The value to place
* @param extent - Tuple of [min, max] from `getExtentOf`
* @return Position between 0 and 1
*/
const getNormalizedValue = (value, extent) => {
	const [min, max] = extent;
	if (min === max) return 1;
	return Math.min(1, Math.max(0, (value - min) / (max - min)));
};
/**
* Place a value by its distance in log space and snap it to `steps`, so a
* tenfold jump moves the color by the same amount wherever it falls in the
* series and a cell always matches a legend swatch. Undefined at or below zero,
* so the caller checks `canPlaceOnLogScale` first.
*
* @param value  - The value to place
* @param extent - Tuple of [min, max] from `getExtentOf`
* @param steps  - How many color steps the cells share with the legend
* @return The swatch position between 0 and 1
*/
const getLogValue = (value, extent, steps) => {
	const [min, max] = extent;
	if (min === max) return 1;
	const position = (Math.log(value) - Math.log(min)) / (Math.log(max) - Math.log(min));
	return Math.round(Math.min(1, Math.max(0, position)) * (steps - 1)) / (steps - 1);
};
/**
* Whether a series can take the log scale. A negative has no logarithm, and
* `getExtentOf` strips the zeros that paint as empty cells, so a floor at or
* below zero means the series holds a negative. A flat extent places at 1 on
* either scale, which covers a series with nothing on the scale at all.
*
* @param extent - The extent from `getExtentOf`
* @return True when the log scale can place every value the extent spans
*/
const canPlaceOnLogScale = (extent) => extent[0] === extent[1] || extent[0] > 0;
exports.canPlaceOnLogScale = canPlaceOnLogScale;
exports.getExtentOf = getExtentOf;
exports.getLogValue = getLogValue;
exports.getNormalizedValue = getNormalizedValue;
exports.isEmptyValue = isEmptyValue;
exports.isPresent = isPresent;
exports.scaleValues = scaleValues;

//# sourceMappingURL=use-heatmap-colors.cjs.map