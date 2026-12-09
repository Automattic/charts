import "../../components/legend/index.js";
import { Legend } from "../../components/legend/legend.js";
import { BandHighlightSelection, BarChartProps } from "./types.js";
import { ResponsiveConfig } from "../private/with-responsive/with-responsive.js";
import { Optional } from "../../types.js";
import "../private/with-responsive/index.js";
import { ComponentType, FC } from "react";
type BarChartBaseProps = Optional<BarChartProps, 'width' | 'height' | 'size'>;
interface BarChartSubComponents {
  Legend: ComponentType<React.ComponentProps<typeof Legend>>;
}
type BarChartComponent = FC<BarChartBaseProps> & BarChartSubComponents;
type BarChartResponsiveComponent = FC<BarChartBaseProps & ResponsiveConfig> & BarChartSubComponents;
declare const BarChart: BarChartComponent;
declare const BarChartResponsive: BarChartResponsiveComponent;
export { type BarChartProps, BarChart as BarChartUnresponsive, BarChartResponsive as default };