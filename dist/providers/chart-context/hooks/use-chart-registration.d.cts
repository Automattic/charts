import "../../../components/legend/index.cjs";
import { BaseLegendItem } from "../../../components/legend/types.cjs";
import { ChartType } from "../../../types.cjs";
export declare const useChartRegistration: ({ chartId, legendItems, chartType, isDataValid, metadata }: {
  chartId: string;
  legendItems: BaseLegendItem[];
  chartType: ChartType;
  isDataValid: boolean;
  metadata?: Record<string, unknown>;
}) => void;