// src/utils/get-styles.ts
/**
* Utility function to get consolidated line styles for a series
* This consolidates the logic used by both LineChart and Legend components
*
* @param {SeriesData} seriesData    - The series data containing styling options
* @param {number}     index         - The index of the series in the data array
* @param {ChartTheme} providerTheme - The chart theme configuration
* @return {LineStyles} The consolidated line styles for the series
*/
function getSeriesLineStyles(seriesData, index, providerTheme) {
	const themeSemanticLineStyle = providerTheme?.lineChart?.lineStyles?.[seriesData.options?.type];
	const themeSeriesLineStyle = providerTheme?.seriesLineStyles?.[index % providerTheme.seriesLineStyles.length];
	return seriesData.options?.seriesLineStyle ?? themeSemanticLineStyle ?? themeSeriesLineStyle ?? {};
}
/**
* Utility to get consolidated bar styles for a series by semantic type.
* Mirrors getSeriesLineStyles: a series with `options.type` (e.g. 'comparison')
* resolves to `theme.barChart.barStyles[ type ]`.
*
* @param {SeriesData} seriesData    - The series data containing styling options
* @param {number}     index         - The index of the series in the data array
* @param {ChartTheme} providerTheme - The chart theme configuration
* @return {BarStyles} The consolidated bar styles for the series
*/
function getSeriesBarStyles(seriesData, index, providerTheme) {
	const type = seriesData.options?.type;
	return (type && providerTheme?.barChart?.barStyles?.[type]) ?? {};
}
/**
* Utility function to get shape styles for a legend item
*
* @param {SeriesData}  series      - The series data containing styling options
* @param {number}      index       - The index of the series in the data array
* @param {ChartTheme}  theme       - The chart theme configuration
* @param {LegendShape} legendShape - The shape to use for the item (optional)
* @return {Record< string, unknown >} The shape styles for the item
*/
function getItemShapeStyles(series, index, theme, legendShape) {
	const seriesShapeStyles = series.options?.legendShapeStyle ?? {};
	const lineStyles = legendShape === "line" ? getSeriesLineStyles(series, index, theme) : {};
	const barOpacity = legendShape !== "line" ? getSeriesBarStyles(series, index, theme).opacity : void 0;
	const barShapeStyles = barOpacity !== void 0 ? { opacity: barOpacity } : {};
	const themeShapeStyles = theme.legend?.shapeStyles?.[index];
	const explicitStyles = {
		...seriesShapeStyles,
		...lineStyles
	};
	return {
		...Object.values(explicitStyles).some((value) => value !== void 0 && value !== null && value !== "") ? explicitStyles : themeShapeStyles ?? {},
		...barShapeStyles
	};
}
exports.getItemShapeStyles = getItemShapeStyles;
exports.getSeriesBarStyles = getSeriesBarStyles;
exports.getSeriesLineStyles = getSeriesLineStyles;

//# sourceMappingURL=get-styles.cjs.map