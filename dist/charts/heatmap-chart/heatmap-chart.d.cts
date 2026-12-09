import { ResponsiveConfig } from "../private/with-responsive/with-responsive.cjs";
import "./private/index.cjs";
import { HeatmapChartProps } from "./types.cjs";
import { HeatmapLegend } from "./private/heatmap-legend.cjs";
import "../private/with-responsive/index.cjs";
import { FC } from "react";
interface HeatmapChartSubComponents {
  Legend: typeof HeatmapLegend;
}
declare const HeatmapChart: FC<HeatmapChartProps> & HeatmapChartSubComponents;
declare const HeatmapChartResponsive: FC<HeatmapChartProps & ResponsiveConfig> & HeatmapChartSubComponents;
export { HeatmapChart as HeatmapChartUnresponsive, HeatmapChartResponsive as default };