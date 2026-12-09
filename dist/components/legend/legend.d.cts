import { BaseLegendItem, BaseLegendProps } from "./types.cjs";
export declare const Legend: import("react").ForwardRefExoticComponent<Omit<BaseLegendProps, "items"> & {
  items?: BaseLegendItem[];
  chartId?: string;
} & import("react").RefAttributes<HTMLDivElement>>;