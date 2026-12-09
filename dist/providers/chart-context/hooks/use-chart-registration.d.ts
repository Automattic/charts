import "../../../components/legend/index.js";
import { BaseLegendItem } from "../../../components/legend/types.js";
import { ChartType } from "../../../types.js";
export declare const useChartRegistration: ({ chartId, legendItems, chartType, isDataValid, metadata }: {
  chartId: string;
  legendItems: BaseLegendItem[];
  chartType: ChartType;
  isDataValid: boolean;
  metadata?: Record<string, unknown>;
}) => void;