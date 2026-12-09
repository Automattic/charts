import "../../../components/legend/index.js";
import "../../../types.js";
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