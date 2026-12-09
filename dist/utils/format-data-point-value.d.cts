import "../types.cjs";
/**
 * What figure to show for a data point.
 * - 'percentage': its share of the total (e.g. "23%") [default]
 * - 'value': its raw value (e.g. "30000")
 * - 'valueDisplay': the value the consumer formatted (e.g. "30K")
 * - 'none': no figure, the label alone
 */
export type LegendValueDisplay = 'percentage' | 'value' | 'valueDisplay' | 'none';