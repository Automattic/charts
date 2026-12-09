import { ChartFormatting } from "../../../types.cjs";
/**
 * The locale and time zone dates are rendered in, as set on `GlobalChartsProvider`.
 *
 * Falls back to the runtime's own rather than throwing: charts render outside a
 * provider, and a host that sets neither gets exactly the browser-default
 * behavior this package had before the context existed.
 *
 * @return The host's formatting context.
 */
export declare const useChartFormatting: () => ChartFormatting;