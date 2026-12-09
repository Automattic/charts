import { Fragment, jsx } from "react/jsx-runtime";
// src/charts/private/chart-composition/chart-html.tsx
/**
* Compound component for HTML children in charts.
* This component serves as a marker for HTML content that should be rendered
* outside the chart's SVG element. The actual rendering is handled by the parent chart.
*
* @param {PropsWithChildren} props          - Component props
* @param {ReactNode}         props.children - Child elements to render outside the SVG
* @return {JSX.Element} The children wrapped in a fragment
*/
const ChartHTML = ({ children }) => {
	return /* @__PURE__ */ jsx(Fragment, { children });
};
ChartHTML.displayName = "Chart.HTML";
export { ChartHTML };

//# sourceMappingURL=chart-html.js.map