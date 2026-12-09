import { ResponsiveConfig } from "../private/with-responsive/with-responsive.js";
import "./private/index.js";
import { HeatmapChartProps } from "./types.js";
import { HeatmapLegend } from "./private/heatmap-legend.js";
import "../private/with-responsive/index.js";
import { FC } from "react";
interface HeatmapChartSubComponents {
  Legend: typeof HeatmapLegend;
}
declare const HeatmapChart: FC<HeatmapChartProps> & HeatmapChartSubComponents;
declare const HeatmapChartResponsive: FC<HeatmapChartProps & ResponsiveConfig> & HeatmapChartSubComponents;
export { HeatmapChart as HeatmapChartUnresponsive, HeatmapChartResponsive as default };