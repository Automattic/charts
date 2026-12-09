import "../../components/legend/index.cjs";
import { Legend } from "../../components/legend/legend.cjs";
import { BandHighlightSelection, BarChartProps } from "./types.cjs";
import { ResponsiveConfig } from "../private/with-responsive/with-responsive.cjs";
import { Optional } from "../../types.cjs";
import "../private/with-responsive/index.cjs";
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