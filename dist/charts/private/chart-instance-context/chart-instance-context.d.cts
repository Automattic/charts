import "../../../components/legend/index.cjs";
import "../../../types.cjs";
export interface ChartInstanceRef {
  getScales: () => {
    xScale: unknown;
    yScale: unknown;
  } | null;
  getChartDimensions: () => {
    width: number;
    height: number;
    margin: {
      top?: number;
      right?: number;
      bottom?: number;
      left?: number;
    };
  };
}