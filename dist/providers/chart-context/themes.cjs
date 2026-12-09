// src/providers/chart-context/themes.ts
/**
* Default theme configuration: the shape and spacing a consumer can override.
*
* For a color, set the matching `--a8c-charts-color-*` role in CSS instead; the `var()`
* chains that deliver those live in `private/catalog-pointers.ts`.
*/
const defaultTheme = {
	gridStyles: { strokeWidth: 1 },
	tickLength: 4,
	xTickLineStyles: { strokeWidth: 1 },
	xAxisLineStyles: { strokeWidth: 1 },
	legend: {
		labelStyles: {},
		containerStyles: {},
		shapeStyles: []
	},
	seriesLineStyles: [],
	glyphs: [],
	svgLabelSmall: { fontFamily: "inherit" },
	svgLabelBig: { fontFamily: "inherit" },
	annotationStyles: {},
	leaderboardChart: { labelSpacing: "xs" },
	lineChart: { lineStyles: { comparison: {
		strokeDasharray: "4 4",
		strokeLinecap: "square"
	} } },
	barChart: { barStyles: { comparison: { widthFactor: 1.5 } } },
	sparkline: {
		margin: {
			top: 2,
			right: 2,
			bottom: 2,
			left: 2
		},
		strokeWidth: 1.5
	},
	compactWhenShort: {
		below: 140,
		margin: {
			top: 2,
			right: 2,
			bottom: 2,
			left: 2
		}
	},
	heatmapChart: {
		compactCellGap: 2,
		compactCellSize: 11,
		groupGap: 24
	}
};
exports.defaultTheme = defaultTheme;

//# sourceMappingURL=themes.cjs.map