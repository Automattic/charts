import "../private/with-responsive/index.cjs";
import { LegendValueDisplay } from "../../utils/format-data-point-value.cjs";
import "../../components/legend/index.cjs";
import { ResponsiveConfig } from "../private/with-responsive/with-responsive.cjs";
import { BaseChartProps, DataPointPercentage, DataPointPercentageCalculated, Optional } from "../../types.cjs";
import { ChartComponentWithComposition } from "../private/chart-composition/types.cjs";
import "../private/chart-composition/index.cjs";
import { ReactNode } from "react";
/**
 * Parameters passed to the renderTooltip function for pie charts.
 */
export type PieChartRenderTooltipParams = {
  /**
   * The data point being hovered, including label, value, and calculated percentage.
   */
  tooltipData: DataPointPercentageCalculated;
};
export interface PieChartProps extends BaseChartProps<DataPointPercentage[]> {
  /**
   * Inner radius in pixels. If > 0, creates a donut chart. Defaults to 0.
   */
  innerRadius?: number;
  /**
   * Add padding to the chart
   */
  padding?: number;
  /**
   * Thickness of the pie chart.
   * A value between 0 and 1, where 0 means no thickness
   * and 1 means the maximum thickness.
   */
  thickness?: number;
  /**
   * Scale of the gap between groups in the pie chart
   * A value between 0 and 1, where 0 means no gap.
   */
  gapScale?: number;
  /**
   * Scale of the corner radius for the pie chart segments.
   * A value between 0 and 1, where 0 means no corner radius.
   */
  cornerScale?: number;
  /**
   * Whether to show labels on pie segments. Defaults to true.
   */
  showLabels?: boolean;
  /**
   * What type of value to display in the legend when showValues is true.
   * - 'percentage': Shows percentage values (e.g., "23%") [default]
   * - 'value': Shows raw numeric values (e.g., "30000")
   * - 'valueDisplay': Shows formatted values (e.g., "30K")
   * - 'none': Shows no values, only labels
   */
  legendValueDisplay?: LegendValueDisplay;
  /**
   * Use the children prop to render additional elements on the chart.
   */
  children?: ReactNode;
  /**
   * Horizontal offset for tooltip positioning in pixels (default: 0)
   */
  tooltipOffsetX?: number;
  /**
   * Vertical offset for tooltip positioning in pixels (default: -15)
   */
  tooltipOffsetY?: number;
  /**
   * Custom render function for tooltip content.
   * When provided, replaces the default `label: value` tooltip with custom content.
   */
  renderTooltip?: (params: PieChartRenderTooltipParams) => ReactNode;
}
type PieChartBaseProps = Optional<PieChartProps, 'size'>;
type PieChartComponent = ChartComponentWithComposition<PieChartBaseProps>;
type PieChartResponsiveComponent = ChartComponentWithComposition<PieChartBaseProps & ResponsiveConfig>;
declare const PieChart: PieChartComponent;
declare const PieChartResponsive: PieChartResponsiveComponent;
export { PieChart as PieChartUnresponsive, PieChartResponsive as default };