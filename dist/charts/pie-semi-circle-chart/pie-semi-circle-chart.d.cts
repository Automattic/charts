import "../../components/legend/index.cjs";
import { LegendValueDisplay } from "../../utils/format-data-point-value.cjs";
import { BaseChartProps, DataPointPercentage, DataPointPercentageCalculated, Optional } from "../../types.cjs";
import { ResponsiveConfig } from "../private/with-responsive/with-responsive.cjs";
import "../private/chart-composition/index.cjs";
import { ChartComponentWithComposition } from "../private/chart-composition/types.cjs";
import "../private/with-responsive/index.cjs";
import { PieProvidedProps } from "@visx/shape";
import { ReactNode } from "react";
/**
 * Parameters passed to the renderTooltip function for semi-circle charts.
 */
export type PieSemiCircleChartRenderTooltipParams = {
  /**
   * The data point being hovered, including label, value, and calculated percentage.
   */
  tooltipData: DataPointPercentageCalculated;
};
export interface PieSemiCircleChartProps extends BaseChartProps<DataPointPercentage[]> {
  /**
   * Explicit width of the chart container in pixels.
   * When omitted, the chart fills its parent container's width.
   * The chart always maintains a 2:1 width-to-height ratio, constrained by available space.
   */
  width?: number;
  /**
   * Thickness of the pie chart. A value between 0 and 1
   */
  thickness?: number;
  /**
   * Direction of chart rendering
   * true for clockwise, false for counter-clockwise
   */
  clockwise?: boolean;
  /**
   * Label text to display above the chart
   */
  label?: string;
  /**
   * Note text to display below the label
   */
  note?: string;
  /**
   * Use the children prop to render additional elements on the chart.
   */
  children?: ReactNode;
  /**
   * What type of value to display in the legend when showValues is true.
   * - 'percentage': Shows percentage values (e.g., "23%") [default]
   * - 'value': Shows raw numeric values (e.g., "30000")
   * - 'valueDisplay': Shows formatted values (e.g., "30K")
   * - 'none': Shows no values, only labels
   */
  legendValueDisplay?: LegendValueDisplay;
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
  renderTooltip?: (params: PieSemiCircleChartRenderTooltipParams) => ReactNode;
}
type PieSemiCircleChartBaseProps = Optional<PieSemiCircleChartProps, 'width'>;
type PieSemiCircleChartComponent = ChartComponentWithComposition<PieSemiCircleChartBaseProps>;
type PieSemiCircleChartResponsiveComponent = ChartComponentWithComposition<PieSemiCircleChartBaseProps & ResponsiveConfig>;
export type ArcData = PieProvidedProps<DataPointPercentageCalculated>['arcs'][number];
declare const PieSemiCircleChart: PieSemiCircleChartComponent;
declare const PieSemiCircleChartResponsive: PieSemiCircleChartResponsiveComponent;
export { PieSemiCircleChart as PieSemiCircleChartUnresponsive, PieSemiCircleChartResponsive as default };