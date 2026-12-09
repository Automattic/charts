import "../../components/legend/index.js";
import { Legend } from "../../components/legend/legend.js";
import "../private/chart-instance-context/index.js";
import { ChartInstanceRef } from "../private/chart-instance-context/chart-instance-context.js";
import { AreaChartProps } from "./types.js";
import { Optional } from "../../types.js";
import { ResponsiveConfig } from "../private/with-responsive/with-responsive.js";
import "../private/with-responsive/index.js";
type AreaChartSubComponents = {
  Legend: typeof Legend;
};
type AreaChartBaseProps = Optional<AreaChartProps, 'width' | 'height' | 'size'>;
type AreaChartComponent = React.ForwardRefExoticComponent<AreaChartBaseProps & React.RefAttributes<ChartInstanceRef>> & AreaChartSubComponents;
type AreaChartResponsiveComponent = React.ForwardRefExoticComponent<AreaChartBaseProps & ResponsiveConfig & React.RefAttributes<ChartInstanceRef>> & AreaChartSubComponents;
declare const AreaChart: AreaChartComponent;
declare const AreaChartResponsive: AreaChartResponsiveComponent;
export { AreaChart as AreaChartUnresponsive, AreaChartResponsive as default };