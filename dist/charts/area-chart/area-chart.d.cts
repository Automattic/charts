import "../../components/legend/index.cjs";
import { Legend } from "../../components/legend/legend.cjs";
import "../private/chart-instance-context/index.cjs";
import { ChartInstanceRef } from "../private/chart-instance-context/chart-instance-context.cjs";
import { AreaChartProps } from "./types.cjs";
import { Optional } from "../../types.cjs";
import { ResponsiveConfig } from "../private/with-responsive/with-responsive.cjs";
import "../private/with-responsive/index.cjs";
type AreaChartSubComponents = {
  Legend: typeof Legend;
};
type AreaChartBaseProps = Optional<AreaChartProps, 'width' | 'height' | 'size'>;
type AreaChartComponent = React.ForwardRefExoticComponent<AreaChartBaseProps & React.RefAttributes<ChartInstanceRef>> & AreaChartSubComponents;
type AreaChartResponsiveComponent = React.ForwardRefExoticComponent<AreaChartBaseProps & ResponsiveConfig & React.RefAttributes<ChartInstanceRef>> & AreaChartSubComponents;
declare const AreaChart: AreaChartComponent;
declare const AreaChartResponsive: AreaChartResponsiveComponent;
export { AreaChart as AreaChartUnresponsive, AreaChartResponsive as default };