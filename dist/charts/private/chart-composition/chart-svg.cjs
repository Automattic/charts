let react_jsx_runtime = require("react/jsx-runtime");
// src/charts/private/chart-composition/chart-svg.tsx
/**
* Compound component for SVG children in charts.
* This component serves as a marker for SVG content that should be rendered
* inside the chart's SVG element. The actual rendering is handled by the parent chart.
*
* @param {PropsWithChildren} props          - Component props
* @param {ReactNode}         props.children - Child elements to render inside the SVG
* @return {JSX.Element} The children wrapped in a fragment
*/
const ChartSVG = ({ children }) => {
	return /* @__PURE__ */ (0, react_jsx_runtime.jsx)(react_jsx_runtime.Fragment, { children });
};
ChartSVG.displayName = "Chart.SVG";
exports.ChartSVG = ChartSVG;

//# sourceMappingURL=chart-svg.cjs.map