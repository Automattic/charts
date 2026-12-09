// src/charts/bar-chart/private/category.ts
/**
* Whether two data points sit at the same category: the same label, or the same date.
*
* @param point    - A data point.
* @param category - The data point naming the category.
* @return Whether `point` is at `category`.
*/
function isSameCategory(point, category) {
	return category.label ? point.label === category.label : !!category.date && !!point.date && point.date.getTime() === category.date.getTime();
}
/**
* The category a data point sits at, as a key two points share when `isSameCategory` holds.
*
* @param point - A data point.
* @return The category key.
*/
function categoryKey(point) {
	return point.label ? `label:${point.label}` : `date:${point.date?.getTime()}`;
}
exports.categoryKey = categoryKey;
exports.isSameCategory = isSameCategory;

//# sourceMappingURL=category.cjs.map