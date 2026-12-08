import { LegendOrdinal } from "@visx/legend";
import { CircleSubjectProps, ConnectorProps, LabelProps, LineSubjectProps } from "@visx/annotation";
import { AxisRendererProps, AxisScale, Orientation, TickFormatter } from "@visx/axis";
import { PickD3Scale, ScaleInput, ScaleType } from "@visx/scale";
import { TextProps } from "@visx/text";
import { EventHandlerParams, EventHandlerParams as EventHandlerParams$1, GlyphProps, GridStyles, GridStyles as GridStyles$1, LineStyles, LineStyles as LineStyles$1, TooltipContextType } from "@visx/xychart";
import { CSSProperties, ComponentClass, ComponentProps, ComponentType, FC, HTMLAttributes, JSX, MouseEvent, PointerEvent, PropsWithChildren, ReactElement, ReactNode, SVGProps } from "react";
import { TooltipProps as TooltipProps$1, UseTooltipPortalOptions } from "@visx/tooltip";
import { PieProvidedProps } from "@visx/shape";
type ValueOf<T> = T[keyof T];
type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>;
/**
 * Mirrors the WordPress Design System gap token scale used by the WordPress UI Stack.
 */
type GapSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
type LegendShapeLabel<Data, Output, ExtraAttributes = object> = {
  datum: Data;
  index: number;
  text: string;
  value?: Output;
} & ExtraAttributes;
type LegendShapeRenderProps<Data, Output> = {
  width?: string | number;
  height?: string | number;
  label: LegendShapeLabel<Data, Output>;
  item: Data;
  itemIndex: number;
  fill?: string;
  size?: string | number;
  style?: CSSProperties;
};
type LegendShape<Data, Output> = 'rect' | 'circle' | 'line' | FC<LegendShapeRenderProps<Data, Output>> | ComponentClass<LegendShapeRenderProps<Data, Output>>;
type GoogleDataTableColumnType = 'string' | 'number' | 'boolean' | 'date' | 'datetime' | 'timeofday';
export declare enum GoogleDataTableColumnRoleType {
  annotation = "annotation",
  annotationText = "annotationText",
  certainty = "certainty",
  emphasis = "emphasis",
  interval = "interval",
  scope = "scope",
  style = "style",
  tooltip = "tooltip",
  domain = "domain"
}
type GoogleDataTableColumn = {
  type: GoogleDataTableColumnType;
  label?: string;
  role?: GoogleDataTableColumnRoleType;
  pattern?: string;
  p?: Record<string, unknown>;
  id?: string;
} | string;
type GoogleDataTableCell = {
  v?: unknown;
  f?: string;
  p?: Record<string, unknown>;
} | string | number | boolean | Date | null;
type GoogleDataTableRow = GoogleDataTableCell[];
type ChartType = 'area' | 'bar' | 'conversion-funnel' | 'leaderboard' | 'line' | 'pie' | 'pie-semi-circle';
type OrientationType = ValueOf<typeof Orientation>;
/**
 * Styling for one annotation, as its `styles` prop. Colors belong here because
 * `--a8c-charts-color-annotation` moves every annotation on the page at once and no
 * selector narrows it to one.
 */
type AnnotationStyles = {
  circleSubject?: Omit<CircleSubjectProps, 'x' | 'y' | 'fill'> & {
    fill?: string;
  };
  lineSubject?: Omit<LineSubjectProps, 'x' | 'y'>;
  connector?: Omit<ConnectorProps, 'x' | 'y' | 'dx' | 'dy'>;
  label?: Omit<LabelProps, 'title' | 'subtitle' | 'x' | 'y'> & {
    x?: number | 'start' | 'end';
    y?: number | 'start' | 'end';
  };
};
/**
 * Annotation styling on the theme: geometry only. Colors come from
 * `--a8c-charts-color-annotation` and `--a8c-charts-color-surface`.
 */
type ThemeAnnotationStyles = {
  circleSubject?: Omit<CircleSubjectProps, 'x' | 'y' | 'fill' | 'stroke'>;
  lineSubject?: Omit<LineSubjectProps, 'x' | 'y' | 'stroke'>;
  connector?: Omit<ConnectorProps, 'x' | 'y' | 'dx' | 'dy' | 'stroke'>;
  label?: Omit<LabelProps, 'title' | 'subtitle' | 'x' | 'y' | 'anchorLineStroke' | 'backgroundFill'> & {
    x?: number | 'start' | 'end';
    y?: number | 'start' | 'end';
  };
};
type DataPoint = {
  label: string;
  value: number;
  /** Per-point fill override for BarChart; other built-in charts ignore it. */
  color?: string;
};
/**
 * Data format for GeoChart - uses Google Charts native data format for maximum flexibility.
 * First element is the header row, subsequent elements are data rows.
 *
 * Country identifiers can be either full country names or ISO 3166-1 alpha-2 codes (e.g., 'United States' or 'US').
 * Full names are recommended for better readability in tooltips.
 *
 * @example Basic usage with country names:
 * [['Country', 'Value'], ['United States', 100], ['Canada', 50], ['United Kingdom', 75]]
 *
 * @example With custom HTML tooltips:
 * [
 *   ['Country', 'Value', { type: 'string', role: 'tooltip', p: { html: true } }],
 *   ['United States', 100, '<b>United States</b><br/>100 visitors'],
 *   ['Canada', 50, '<b>Canada</b><br/>50 visitors']
 * ]
 *
 * @example With formatted values (v = value, f = formatted):
 * [
 *   ['Country', 'Value'],
 *   ['United States', { v: 100, f: '100 visitors' }],
 *   ['Canada', { v: 50, f: '50 visitors' }]
 * ]
 *
 * @example With multiple columns:
 * [
 *   ['Country', 'Population', 'Area'],
 *   ['United States', 331000000, 9834000],
 *   ['Canada', 38000000, 9985000]
 * ]
 */
type GeoData = [GoogleDataTableColumn[], ...GoogleDataTableRow[]];
type DataPointDate = {
  date?: Date;
  /**
   * Supported Formats:
   * - YYYY-MM-DD (local)
   * - YYYY-MM-DD HH:mm:ss (local)
   * - YYYY-MM-DD HH:mm (local)
   * - YYYY-MM-DDTHH:mm:ss (local)
   * - YYYY-MM-DDTHH:mm:ss.SSS (local)
   * - YYYY-MM-DDTHH:mm (local)
   * - YYYY-MM-DDTHH:mm:ssZ (UTC → local)
   * - YYYY-MM-DDTHH:mm:ss±HH:mm (offset → local)
   */
  dateString?: string;
  value: number | null;
  label?: string;
  /** Per-point fill override for BarChart; other built-in charts ignore it. */
  color?: string;
};
type LeaderboardFigure = {
  value: number;
  /**
   * The figure in the previous period. Omit when the row has no match there.
   */
  previousValue?: number;
  /**
   * Percentage change. Derived from the values when omitted; a passed value wins.
   */
  delta?: number;
};
type LeaderboardEntryFields = {
  /**
   * Unique internal key (e.g., 'key-direct')
   */
  id: string;
  /**
   * Human-readable name (e.g., 'Direct') or a JSX element (e.g., <h4>Direct</h4>)
   */
  label: string | ReactElement;
  /**
   * Value of the entry
   */
  currentValue: number;
  /**
   * Value of the entry in the previous period. Omit when this row has no
   * matching comparison-period value.
   */
  previousValue?: number;
  /**
   * Width of current bar, as %. Derived from the values when omitted; a passed value wins.
   * A negative share extends the bar from a shared zero point toward the inline start, for every row.
   */
  currentShare?: number;
  /**
   * Width of previous bar, as %. Derived from `previousValue` when omitted; a passed value wins.
   */
  previousShare?: number;
  /**
   * Percentage change. Derived from the values when omitted; a passed value wins.
   */
  delta?: number;
  /**
   * Further figures of the entry, keyed by the `id` of the column in `figureColumns` that
   * draws them, e.g. the requests blocked next to the requests served.
   */
  figures?: Record<string, LeaderboardFigure>;
  /**
   * Optional color for the entry's image/icon
   */
  imageColor?: string;
  /**
   * Optional click handler. When provided, the entire row becomes an
   * interactive `<button>`: clickable and keyboard-focusable (Enter/Space),
   * with a chevron affordance revealed on hover/focus. The consumer
   * decides what the action does (e.g. drill-down). Rows without onClick are
   * inert and render unchanged.
   *
   * For links or other interactive affordances (external-link icons, info
   * tooltips), put them in the `label` render prop instead of using onClick —
   * a row is either a button (onClick) or carries interactive label content,
   * never both, since interactive elements cannot be nested in HTML. The
   * exception is a row that sets `hasInteractiveLabel`.
   */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  /**
   * Optional accessible name for the interactive row's `<button>`. Only applies
   * when `onClick` is set — without it the row renders as a Fragment with no
   * element to receive `aria-label`. By default the button derives its name from
   * its rendered content (label text plus the formatted value), which is the
   * right outcome for plain-text labels. Set this when the `label` is JSX whose
   * text content does not yield a clean name on its own — e.g. an image-only
   * label — to give assistive tech a deterministic, human-readable name.
   */
  ariaLabel?: string;
  /**
   * With `fitRows`, keeps the row when others are hidden for lack of room, after them and
   * after the overflow row. Folds into the overflow row when keeping it would leave no other row.
   */
  pinned?: 'end';
};
type LeaderboardEntry = LeaderboardEntryFields & ({
  hasInteractiveLabel?: false;
} | {
  /**
   * Set when the `label` holds its own link or button. The row's button
   * then sits behind the row instead of around it, so both stay operable.
   * Requires `onClick`, and `ariaLabel` since the button wraps no text.
   */
  hasInteractiveLabel: true;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  ariaLabel: string;
});
type GradientStop = {
  offset: string;
  color?: string;
  opacity?: number;
};
type SeriesDataOptions = {
  gradient?: {
    from?: string;
    to?: string;
    fromOpacity?: number;
    toOpacity?: number;
    stops?: GradientStop[];
  };
  stroke?: string;
  seriesLineStyle?: LineStyles$1;
  legendShapeStyle?: CSSProperties;
  type?: 'comparison';
};
type SeriesData = {
  group?: string;
  label: string;
  data: DataPointDate[] | DataPoint[];
  options?: SeriesDataOptions;
};
/**
 * Visual styling for a bar series of a given semantic type (e.g. 'comparison').
 * `widthFactor` is the bar width relative to the primary bar slot (1.5 = 150%).
 */
type BarStyles = {
  widthFactor?: number;
  /**
   * Draws the comparison bar translucent, in its primary's color, instead of the opaque tones the chart picks.
   * @deprecated Comparison bars are opaque. Leave this unset; set the comparison series' `options.stroke` for a color of its own.
   */
  opacity?: number;
};
/**
 * How a bar chart places its series in a category. `grouped` puts each primary series in a slot of its own; `overlap` puts every primary in one slot and every comparison in a second, and overlaps the `group`s within each slot; `stacked` stacks every primary in one bar, the first series at the bottom, and sums every comparison into one bar in a second slot.
 */
type BarChartLayout = 'grouped' | 'overlap' | 'stacked';
type MultipleDataPointsDate = {
  label: string;
  data: DataPointDate[];
};
/**
 * Input data point for percentage-based charts (pie, donut, semi-circle).
 * Provide values; percentages will be calculated automatically.
 */
type DataPointPercentage = {
  /**
   * Label for the data point
   */
  label: string;
  /**
   * Numerical value used for slice sizing.
   * Percentages are calculated automatically from values.
   */
  value: number;
  /**
   * Formatted value for display (e.g., "30K" instead of 30000)
   */
  valueDisplay?: string;
  /**
   * Color code for the segment, by default colors are taken from the theme but this property can overrides it
   */
  color?: string;
  /**
   * Group for the data point, used to match color with groups on other charts
   */
  group?: string;
};
/**
 * Internal type with calculated percentage.
 * Used internally after percentage calculation from values.
 */
type DataPointPercentageCalculated = DataPointPercentage & {
  /**
   * Calculated percentage (0-100) based on value relative to total
   */
  percentage: number;
};
/**
 * Base theme configuration for chart components: shape and spacing. Chart colors are
 * `--a8c-charts-color-*` roles set in CSS inside the provider tree, catalogued in
 * `TOKENS.md`.
 */
type ChartTheme = {
  /** Optional CSS styles for grid lines. */
  gridStyles?: Omit<GridStyles$1, 'stroke'>;
  /** Length of axis ticks in pixels */
  tickLength: number;
  /** Styles for x-axis tick lines */
  xTickLineStyles?: Omit<LineStyles$1, 'stroke'>;
  /** Styles for x-axis line */
  xAxisLineStyles?: Omit<LineStyles$1, 'stroke'>;
  /**
   * Per-series line styling — dash pattern, width, cap. These spread on top of the
   * palette-derived stroke, so a color here would override it; a single series takes
   * one through `options.seriesLineStyle`.
   */
  seriesLineStyles?: Array<Omit<LineStyles$1, 'stroke'>>;
  /** Array of render functions for glyphs */
  glyphs?: Array<(<Datum extends object>(props: GlyphProps<Datum>) => ReactNode)>;
  /** Legend specific settings */
  legend?: {
    /** Styles for legend shapes */
    shapeStyles?: Record<string, unknown>[];
    /** Styles for legend labels. */
    labelStyles?: Omit<CSSProperties, 'color'>;
    /** Styles for legend container */
    containerStyles?: CSSProperties;
  };
  /**
   * Styles for small SVG text (eg. axis tick labels), passed through to the XYChart theme.
   *
   * `fontFamily: 'inherit'` is load-bearing here — it overrides the font stack
   * `buildChartTheme` injects inline on SVG `<text>`.
   *
   * Give `fontSize` in pixels (`12` or `'12px'`). Margins and pie labels cannot measure `rem`, `em`, `%` or `var()`, so they use the default size and labels can clip (CHARTS-303). An invalid size is dropped.
   */
  svgLabelSmall?: Omit<TextProps, 'fill'>;
  /**
   * Styles for large SVG text (eg. axis titles), passed through to the XYChart theme.
   *
   * Give `fontSize` in pixels, as for `svgLabelSmall`.
   */
  svgLabelBig?: TextProps;
  annotationStyles?: ThemeAnnotationStyles;
  /** LeaderboardChart specific settings */
  leaderboardChart?: {
    /** Spacing between label and progress bars */
    labelSpacing?: GapSize;
  };
  lineChart?: {
    lineStyles?: Partial<Record<NonNullable<SeriesDataOptions['type']>, Omit<LineStyles$1, 'stroke'>>>;
  };
  barChart?: {
    barStyles?: Partial<Record<NonNullable<SeriesDataOptions['type']>, BarStyles>>;
  };
  /** Sparkline specific settings */
  sparkline?: {
    /** Margin around the sparkline chart */
    margin?: {
      top?: number;
      right?: number;
      bottom?: number;
      left?: number;
    };
    /** Stroke width for the sparkline line */
    strokeWidth?: number;
  };
  /** Compact mode for `compactWhenShort` line, area and bar charts */
  compactWhenShort?: {
    /** Height (px) below which the chart turns compact */
    below?: number;
    /** Margin the chart defaults to while compact */
    margin?: {
      top?: number;
      right?: number;
      bottom?: number;
      left?: number;
    };
  };
  /**
   * HeatmapChart settings. Cell gap, radius, value size and the selection ring come from
   * WPDS tokens in CSS, so only the compact sizing lives here.
   */
  heatmapChart?: {
    /** Gap in px between cells in compact mode */
    compactCellGap?: number;
    /** Fixed square cell size in px for compact mode */
    compactCellSize?: number;
    /** Gap in px between adjacent column groups; in compact mode the minimum, as the gaps share leftover width */
    groupGap?: number;
  };
};
/**
 * Theme configuration with all properties guaranteed to be defined.
 * Useful for merged themes where defaults are provided for all optional properties.
 */
type CompleteChartTheme = Required<ChartTheme> & {
  leaderboardChart: Required<NonNullable<ChartTheme['leaderboardChart']>>;
  lineChart: {
    lineStyles: Record<NonNullable<SeriesDataOptions['type']>, Omit<LineStyles$1, 'stroke'>>;
  };
  barChart: {
    barStyles: Record<NonNullable<SeriesDataOptions['type']>, BarStyles>;
  };
  legend: Required<NonNullable<ChartTheme['legend']>>;
  sparkline: Required<NonNullable<ChartTheme['sparkline']>> & {
    margin: Required<NonNullable<ChartTheme['sparkline']>['margin']>;
  };
  compactWhenShort: Required<NonNullable<ChartTheme['compactWhenShort']>> & {
    margin: Required<NonNullable<ChartTheme['compactWhenShort']>['margin']>;
  };
  heatmapChart: Required<NonNullable<ChartTheme['heatmapChart']>>;
};
/**
 * Bucket resolution of time-series data, as known by the caller (e.g. a
 * granularity selector), for consumers that don't need to infer it.
 */
type TickResolution = 'hour' | 'day' | 'week' | 'month' | 'year';
/**
 * How a chart classified the buckets of the data it's drawing.
 */
type BucketInfo = {
  /**
   * The bucket the series has. Only reports `'week'` when declared: seven-day
   * spacing is indistinguishable from sparse daily data.
   */
  bucket: TickResolution;
  /** The classification tick formats are keyed on. `'week'` reads as `'day'`. */
  displayResolution: Exclude<TickResolution, 'week'>;
};
/**
 * The locale and time zone the time axis and the built-in tooltips render dates
 * in, set once by the host on `GlobalChartsProvider`.
 *
 * Both halves are plain strings the host resolves for itself, so a non-WordPress
 * consumer needs no WordPress package to supply them. Both are optional and
 * default to the JavaScript runtime's own — the viewer's browser locale and
 * browser time zone — which is what every version before this one used
 * unconditionally.
 *
 * `timeZone` re-dates the instants the host supplies, so a value that is really a
 * calendar day shifts under it: `new Date( '2026-08-02' )` is UTC midnight and
 * labels as Aug 1 in `America/Los_Angeles`. Supply true instants alongside a
 * `timeZone`, or set only `locale` for day-bucketed data. `buildCalendarHeatmapData`
 * is the exception: it reads a bare `yyyy-MM-dd` as the day it names.
 */
type ChartFormatting = {
  /** BCP-47 language tag, e.g. `de-DE`. Defaults to the runtime's locale. */
  locale?: string;
  /** IANA time zone name, e.g. `Asia/Tokyo`. Defaults to the runtime's zone. */
  timeZone?: string;
};
type AxisOptions = {
  orientation?: OrientationType;
  numTicks?: number;
  /**
   * Explicit tick values for the axis. When set, takes precedence over `numTicks`
   * so callers can force a specific axis (e.g. integer-only steps on a sparse chart).
   */
  tickValues?: ScaleInput<AxisScale>[];
  /**
   * Most decimal places a value-axis tick may carry, so labels rounded to that precision never repeat;
   * an axis holding fewer than two steps widens to the nearest ones. Whole-number data always uses 0.
   * Ignored on a log scale, or when `tickValues` or the value scale's `domain` is set. Line and bar charts only.
   */
  tickDecimals?: number;
  axisClassName?: string;
  axisLineClassName?: string;
  labelClassName?: string;
  tickClassName?: string;
  tickFormat?: TickFormatter<ScaleInput<AxisScale>>;
  /**
   * Bucket resolution of the data, set on whichever axis carries the dates.
   * When set, the automatic tick formatter derives tick formats from it
   * directly instead of inferring the resolution from point spacing. For
   * daily-or-finer buckets the overall time span still constrains the choice —
   * e.g. hourly buckets spanning more than a week get date ticks, since hour
   * ticks would be unreadable at that span. Ignored when `tickFormat` is set.
   */
  tickResolution?: TickResolution;
  /**
   * Whether to display this axis. Defaults to true.
   */
  display?: boolean;
  /**
   * For more control over rendering or to add event handlers to datum, pass a function as children.
   */
  children?: (renderProps: AxisRendererProps<AxisScale>) => ReactNode;
  /**
   * Controls tick label overflow (bar charts only):
   *
   * - 'ellipsis': Truncate with ellipsis and fit to available space. Labels show full text
   * on hover via native tooltip. Note: A minimum width (20px) is enforced for readability.
   * On very dense charts (bandwidth < 20px), adjacent labels may overlap. To mitigate, use `numTicks`
   * to reduce labels or `tickFormat` to abbreviate text.
   * - undefined: No truncation; labels may overlap.
   *
   * Default: No truncation; labels may overlap.
   */
  labelOverflow?: 'ellipsis';
};
type ScaleOptions = {
  type?: ScaleType;
  zero?: boolean;
  /**
   * Extends the scale's domain to nice round values. Pass `false` together with
   * an explicit `domain` to keep the tick values you set exactly.
   */
  nice?: boolean;
  domain?: [number, number] | [Date, Date];
  range?: [number, number];
  /**
   * For band scale, shortcut for setting `paddingInner` and `paddingOuter` to the same value.
   *
   * For point scale, the outer padding (spacing) at the ends of the range.
   * This is similar to band scale's `paddingOuter`.
   *
   */
  padding?: number;
  /**
   * The inner padding (spacing) within each band step of band scales, as a fraction of the step size. This value must lie in the range [0,1].
   *
   */
  paddingInner?: number;
  /**
   * The outer padding (spacing) at the ends of the range of band and point scales,
   * as a fraction of the step size. This value must lie in the range [0,1].
   *
   */
  paddingOuter?: number;
};
type LegendItemStyles = {
  /** Margin around each legend item. */
  margin?: CSSProperties['margin'];
  /** Flex direction for items within each legend entry. */
  flexDirection?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
};
type LegendLabelStyles = Pick<CSSProperties, 'justifyContent' | 'flex' | 'margin'> & {
  /**
   * Maximum width for legend label text as a CSS value (e.g. '200px', '50%', '10rem').
   * When set, text overflow behavior is controlled by textOverflow.
   */
  maxWidth?: string;
  /**
   * Controls how text behaves when it exceeds maxWidth.
   * - 'ellipsis': Truncate with ellipsis (ideal for widgets/small devices)
   * - 'wrap': Wrap text to multiple lines (default, ideal for larger displays)
   */
  textOverflow?: 'ellipsis' | 'wrap';
};
type LegendShapeStyles = {
  /** Width of the legend shape in pixels. */
  width?: number;
  /** Height of the legend shape in pixels. */
  height?: number;
  /** Margin around the legend shape. */
  margin?: CSSProperties['margin'];
};
/** Position of the legend relative to chart content. */
type LegendPosition = 'top' | 'bottom';
/**
 * Configuration object for chart legend appearance and behavior.
 * Consolidates all legend styling and layout props into a single structured object.
 */
type ChartLegendConfig<T = DataPoint | DataPointDate | LeaderboardEntry> = {
  /**
   * Layout direction of legend items.
   */
  orientation?: 'horizontal' | 'vertical';
  /**
   * Position of the legend relative to the chart.
   * TODO: Add 'left' | 'right' positioning support in future implementation
   */
  position?: LegendPosition;
  /**
   * Alignment of the legend within its position.
   */
  alignment?: 'start' | 'center' | 'end';
  /**
   * Shape of the legend marker icon.
   */
  shape?: LegendShape<T, number>;
  /**
   * Enable interactive legend items that can toggle series visibility.
   * Supported for all chart types that render series.
   * Requires chartId and GlobalChartsProvider.
   * For pie charts, percentages are recalculated so visible segments total 100%.
   */
  interactive?: boolean;
  /**
   * Additional CSS class name for individual legend items.
   */
  itemClassName?: string;
  /**
   * CSS styles for each legend item (margin, flexDirection).
   */
  itemStyles?: LegendItemStyles;
  /**
   * CSS styles for legend labels (maxWidth, textOverflow, justifyContent, flex, margin).
   */
  labelStyles?: LegendLabelStyles;
  /**
   * Styles for legend shapes (width, height, margin).
   */
  shapeStyles?: LegendShapeStyles;
};
/** Names a comparison series' legend item after the label of the series it is compared with. */
type ComparisonItemLabel = (seriesLabel: string) => string;
/**
 * Legend config for charts built from `SeriesData` (line, bar, area). Adds `collapseGroups` on top
 * of the shared config. It is intentionally absent from the base `ChartLegendConfig` so point-based
 * charts (pie, semi-circle pie) — whose data points carry `group` only to coordinate colors — can't
 * set it.
 */
type SeriesChartLegendConfig = ChartLegendConfig<SeriesData[]> & {
  /**
   * Collapse series that share a `group` into a single legend item, labelled by the group's
   * primary series (its first non-comparison member). Off by default, so every series keeps its
   * own item. Combines with `interactive`: a collapsed item toggles every series in its group, an
   * uncollapsed one toggles only its own.
   */
  collapseGroups?: boolean;
  /**
   * Append a static, non-interactive item explaining the comparison overlay whenever a series
   * has `options.type === 'comparison'`. Skipped when that series already has its own item.
   * Pass a string to replace the default label.
   */
  comparisonItem?: boolean | string;
  /**
   * Append one static item per comparison series instead, named by calling this with the label
   * of the series it is compared with, and left out while that series is hidden.
   */
  comparisonSeriesItems?: ComparisonItemLabel;
};
/**
 * Initial visibility options for charts built from labelled series.
 */
interface SeriesVisibilityProps {
  /**
   * Series labels to hide from the first defined value. User changes persist until
   * the chart remounts or its ID changes; later values for the same ID are ignored.
   * Omit to retain the provider's existing visibility for the chart ID.
   */
  defaultHiddenSeries?: readonly string[];
}
/**
 * Compact mode for cartesian charts placed in short containers.
 */
interface CompactWhenShortProps {
  /**
   * Drop the axes, grid and legend, and default to `theme.compactWhenShort.margin`, while the
   * chart is shorter than `theme.compactWhenShort.below`. Series hidden through the legend stay
   * hidden until the chart is tall again. Horizontal bar charts ignore it.
   */
  compactWhenShort?: boolean;
}
interface SeriesEmphasisProps {
  /**
   * Label of the primary series to bring out. Every other series dims to
   * `DIMMED_SERIES_OPACITY`, a comparison series along with the primary it shadows. Null
   * leaves every series at full strength, as does a label no primary carries, which warns in
   * development.
   */
  emphasizedSeries?: string | null;
}
/**
 * Base properties shared across all chart components
 */
type BaseChartProps<T = DataPoint | DataPointDate | LeaderboardEntry> = {
  /**
   * Array of data points to display in the chart
   */
  data: T extends DataPoint | DataPointDate | LeaderboardEntry ? T[] : T;
  /**
   * Optional unique identifier for the chart (auto-generated if not provided)
   */
  chartId?: string;
  /**
   * Additional CSS class name for the chart container
   */
  className?: string;
  /**
   * Accessible name of the chart. Name it after what it shows, and give each chart on a page a different name. Each chart type has a localized default, such as "Line chart".
   */
  ariaLabel?: string;
  /**
   * Width of the chart container in pixels. When omitted, the chart fills its parent's width.
   */
  width?: number;
  /**
   * Height of the chart container in pixels. When omitted, the chart fills its parent's height.
   */
  height?: number;
  /**
   * Maximum diameter of the pie in pixels (pie and donut charts only).
   * The pie will shrink if the container is smaller than this value.
   * When omitted, the pie fills the available space.
   */
  size?: number;
  /**
   * Chart margins
   */
  margin?: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
  };
  /**
   * Callback function for pointer down event
   */
  onPointerDown?: (event: EventHandlerParams$1<DataPoint | DataPointDate>) => void;
  /**
   * Callback function for pointer up event
   */
  onPointerUp?: (event: EventHandlerParams$1<DataPoint | DataPointDate>) => void;
  /**
   * Callback function for pointer move event
   */
  onPointerMove?: (event: EventHandlerParams$1<DataPoint | DataPointDate>) => void;
  /**
   * Callback function for pointer out event
   */
  onPointerOut?: (event: PointerEvent<Element>) => void;
  /**
   * Callback for Enter or Space on the point keyboard navigation has selected:
   * the keyboard counterpart of a click. `index` is the point's position in its
   * series and `key` the series label. A stacked bar chart's comparison total reports
   * `COMPARISON_TOTAL_KEY` and its summed point.
   */
  onDatumActivate?: (params: {
    datum: DataPoint | DataPointDate;
    index: number;
    key: string;
  }) => void;
  /**
   * Whether to show tooltips on hover. False by default.
   */
  withTooltips?: boolean;
  /**
   * Whether to show legend
   */
  showLegend?: boolean;
  /**
   * Legend configuration object for controlling legend appearance and behavior.
   * Includes orientation, position, alignment, shape, styling, and interactivity options.
   */
  legend?: ChartLegendConfig<T>;
  /**
   * Grid visibility. x is default when orientation is vertical. y is default when orientation is horizontal.
   */
  gridVisibility?: 'x' | 'y' | 'xy' | 'none';
  /**
   * Whether to show chart animation on initial render or not
   */
  animation?: boolean;
  /**
   * Gap between chart elements (SVG, legend, children).
   * Uses WordPress design system tokens.
   * @default 'md'
   */
  gap?: GapSize;
  /**
   * More options for the chart.
   */
  options?: {
    yScale?: ScaleOptions;
    xScale?: ScaleOptions;
    axis?: {
      x?: AxisOptions;
      y?: AxisOptions;
    };
  };
};
type VisxLegendProps = Pick<ComponentProps<typeof LegendOrdinal>, 'className' | 'shape' | 'fill' | 'size' | 'labelFormat' | 'labelTransform'>;
type BaseLegendProps = VisxLegendProps & {
  items: BaseLegendItem[];
  orientation?: 'horizontal' | 'vertical';
  position?: LegendPosition;
  alignment?: 'start' | 'center' | 'end';
  /** Additional CSS class name for legend items. */
  itemClassName?: string;
  /** CSS styles for each legend item (margin, flexDirection). */
  itemStyles?: LegendItemStyles;
  /** Additional CSS class name for legend labels. */
  labelClassName?: string;
  /** CSS styles for legend labels (justifyContent, flex, margin). */
  labelStyles?: LegendLabelStyles;
  /** Styles for legend shapes (width, height, margin). */
  shapeStyles?: LegendShapeStyles;
  /**
   * Function for rendering a custom legend layout.
   */
  render?: (items: BaseLegendItem[]) => ReactNode;
  /**
   * Enable interactive legend items that can toggle series visibility.
   * Requires GlobalChartsProvider and chartId to be set.
   */
  interactive?: boolean;
  /**
   * Chart ID for series visibility tracking when interactive mode is enabled.
   */
  chartId?: string;
};
type LegendProps = Omit<BaseLegendProps, 'items'> & {
  items?: BaseLegendItem[];
  chartId?: string;
};
type BaseLegendItem = {
  label: string;
  value?: number | string;
  color: string;
  glyphSize?: number;
  renderGlyph?: <Datum extends object>(props: GlyphProps<Datum>) => ReactNode;
  shapeStyle?: CSSProperties & LineStyles$1;
  /**
   * The series labels this legend item controls. For a grouped item this is every series
   * sharing the group (primary first); for a single series it is just its own label. Used by
   * the interactive legend to toggle a whole group's visibility from one item.
   */
  seriesLabels?: string[];
  /** Set to false for a static item that cannot be toggled or dimmed. */
  interactive?: boolean;
  /** Label of the series this static item describes; the item is left out while it is hidden. */
  describesSeries?: string;
} & ({
  /** Pressed state of the toggle. */
  pressed: boolean;
  /** Makes an interactive legend item a toggle the consumer controls, instead of a series toggle. */
  onToggle: () => void;
} | {
  pressed?: never;
  onToggle?: never;
});
export declare const Legend: import("react").ForwardRefExoticComponent<Omit<BaseLegendProps, "items"> & {
  items?: BaseLegendItem[];
  chartId?: string;
} & import("react").RefAttributes<HTMLDivElement>>;
/**
 * How this data was classified, for consumers that render their own labels.
 *
 * @param data           - The series the chart draws, in any order, dated by `date` or `dateString`.
 * @param tickResolution - Caller-declared bucket resolution, when known.
 * @return The declared or inferred bucket, and the resolution formats key on.
 */
export declare const getBucketInfo: (data: SeriesData[], tickResolution?: TickResolution) => BucketInfo;
/**
 * Parses any supported date string format into an instant, dated in `timeZone` or the runtime's own
 *
 * Uses date-fns for robust parsing and validation. A string carrying timezone info
 * is already an instant and is returned as one, whatever `timeZone` says. A string
 * without it is a wall-clock reading, dated in `timeZone` when one is supplied and
 * in the runtime's own zone when none is.
 *
 * A wall clock a DST gap deleted is moved forward past the gap; one a fall-back repeated
 * resolves to a single instant. Neither policy is selectable. A zone `Intl` rejects falls
 * back to the runtime's own, and warns once outside production.
 *
 * @param {string} dateString - The date string to parse into a date
 * @param {string} [timeZone] - IANA zone a naive string is read in; the runtime's own when absent, and ignored by a string that carries its own offset
 * @return {Date} A Date object representing the parsed instant, or an invalid Date if parsing fails
 */
export declare const parseAsLocalDate: (dateString: string, timeZone?: string) => Date;
/**
 * What figure to show for a data point.
 * - 'percentage': its share of the total (e.g. "23%") [default]
 * - 'value': its raw value (e.g. "30000")
 * - 'valueDisplay': the value the consumer formatted (e.g. "30K")
 * - 'none': no figure, the label alone
 */
type LegendValueDisplay = 'percentage' | 'value' | 'valueDisplay' | 'none';
/**
 * Types for formatMetricValue
 */
type MetricValueType = 'number' | 'average' | 'currency';
type FormatMetricValueOptions = {
  decimals?: number;
  useMultipliers?: boolean;
  signDisplay?: Intl.NumberFormatOptions['signDisplay'];
};
/**
 * Format a numeric metric value based on type, precision and scale.
 * Supports currency, number and percentage, using `@automattic/number-formatters`.
 *
 * @param value                  - The value to format
 * @param type                   - The type of formatting to apply
 * @param options                - Formatting options
 * @param options.decimals       - Number of decimal places to show
 * @param options.useMultipliers - Whether to use K, M, B suffixes for large numbers
 * @param options.signDisplay    - Controls when to display the sign (auto, always, never, exceptZero)
 * @return Formatted string
 */
export declare const formatMetricValue: (value: string | number, type?: MetricValueType, { decimals, useMultipliers, signDisplay }?: FormatMetricValueOptions) => string;
/**
 * Format a percentage value with smart decimal handling.
 * Uses `@automattic/number-formatters` for consistent formatting.
 * Removes unnecessary trailing zeros and caps at 2 decimal places.
 *
 * @param value - The percentage value (0-100 range)
 * @return Formatted percentage string (e.g., "30%", "30.1%", "30.25%")
 */
export declare const formatPercentage: (value: number) => string;
/**
 * Merges chart themes with proper precedence.
 * The second theme (override) takes precedence over the first theme (base).
 *
 * @param baseTheme     - Base theme object
 * @param overrideTheme - Theme to override base with (takes precedence)
 * @return Merged theme with overrideTheme values taking precedence
 */
export declare function mergeThemes(baseTheme: CompleteChartTheme, overrideTheme: Partial<ChartTheme>): CompleteChartTheme;
export declare function mergeThemes(baseTheme: ChartTheme, overrideTheme: Partial<ChartTheme>): ChartTheme;
/**
 * Check if a value is a valid 6-digit hex color
 * @param hex - The value to check
 * @return true if valid hex color format (e.g., '#ff0000')
 */
export declare const isValidHexColor: (hex: unknown) => hex is string;
/**
 * Validate hex color format, throwing descriptive errors if invalid
 * @param  hex - The hex color string to validate
 * @throws {Error} if hex string is malformed
 */
export declare const validateHexColor: (hex: unknown) => void;
/**
 * Convert hex color to rgba with specified opacity.
 * This is genuinely reusable across chart components.
 * @param  hex   - The hex color string (e.g., '#ff0000')
 * @param  alpha - The opacity value. Values outside the [0, 1] range will be clamped by the underlying d3 color library.
 * @return The rgba color string (e.g., 'rgba(255, 0, 0, 0.5)')
 * @throws {Error} if hex string is malformed or alpha is not a valid number
 */
export declare const hexToRgba: (hex: string, alpha: number) => string;
/**
 * Weighted Euclidean distance between two HSL colors.
 *
 * @deprecated Not perceptual and blind to color vision deficiency, so charts no longer use it; it will be removed in a future major version.
 * @param      hsl1 - first color in HSL format [h, s, l]
 * @param      hsl2 - second color in HSL format [h, s, l]
 * @return distance value (0-100+, lower means more similar)
 */
export declare const getColorDistance: (hsl1: [number, number, number], hsl2: [number, number, number]) => number;
/**
 * Parse an HSL string like 'hsl(120, 50%, 50%)' into an HSL tuple.
 *
 * @param hslString - HSL color string
 * @return HSL tuple [h, s, l] or null if invalid
 */
export declare const parseHslString: (hslString: string) => [number, number, number] | null;
/**
 * Normalize any CSS color value to a hex color string.
 * Handles hex, HSL, HSLA, RGB, RGBA, named CSS colors, and CSS variables.
 *
 * @param color      - Any CSS color value
 * @param element    - Optional DOM element for resolving CSS variables
 * @param resolveCss - Function to resolve CSS variables (injected for testability)
 * @param _depth     - Internal recursion depth counter to prevent infinite loops
 * @return hex color string, or the original value if conversion fails
 */
export declare const normalizeColorToHex: (color: string, element?: HTMLElement | null, resolveCss?: (value: string, el?: HTMLElement | null) => string | null, _depth?: number) => string;
/**
 * Lighten a hex color by blending it with white.
 * Useful for creating color gradients or lighter variants.
 *
 * @param  hex   - Hex color string (e.g., '#98C8DF')
 * @param  blend - Blend amount with white (0 = original color, 1 = white)
 * @return Lightened hex color string (e.g., '#cce4ef')
 * @throws {Error} if hex string is malformed
 */
export declare const lightenHexColor: (hex: string, blend: number) => string;
/**
 * Blend one hex color toward another, per-channel in sRGB.
 *
 * @param  fromHex - Starting hex color, returned when blend is 0
 * @param  toHex   - Target hex color, returned when blend is 1
 * @param  blend   - Amount toward toHex, clamped to [0, 1]
 * @return Blended hex color string
 * @throws {Error} if either hex string is malformed
 */
export declare const mixHexColors: (fromHex: string, toHex: string, blend: number) => string;
/**
 * WCAG relative luminance of a hex color (0 = black, 1 = white).
 *
 * @param  hex - Hex color string (e.g., '#98C8DF')
 * @return Relative luminance in the range [0, 1]
 * @throws {Error} if hex string is malformed
 */
export declare const relativeLuminance: (hex: string) => number;
/**
 * Whether light text reads better than dark text on the given background, using the W3C
 * luminance threshold (0.179) that maximizes contrast against black vs white.
 *
 * @deprecated Assumes black and white text, so it ignores label role overrides and cannot guarantee AA; charts no longer use it, and it will be removed in a future major version.
 * @param      backgroundHex - Hex background color
 * @return true if light text should be used; false (dark text) for malformed colors
 */
export declare const prefersLightText: (backgroundHex: string) => boolean;
/**
 * Resolves a CSS custom property (variable) to its computed value.
 * Handles multiple formats:
 * - Plain variable names: '--my-color'
 * - CSS var() syntax: 'var(--my-color)'
 * - CSS var() with fallback: 'var(--my-color, #ffffff)'
 * - Regular values (returned as-is): '#ffffff', 'red'
 *
 * @param value   - A CSS variable name, var() expression, or regular value
 * @param element - Optional DOM element to resolve the variable from (defaults to document.documentElement)
 * @return The resolved value, fallback value, or null if unresolvable
 */
export declare const resolveCssVariable: (value: string, element?: HTMLElement | null) => string | null;
interface ChartLegendOptions {
  withGlyph?: boolean;
  glyphSize?: number;
  renderGlyph?: <Datum extends object>(props: GlyphProps<Datum>) => ReactNode;
  showValues?: boolean;
  legendValueDisplay?: LegendValueDisplay;
  legendShape?: LegendShape<SeriesData[], number>;
  /**
   * Collapse series that share a `group` into a single legend item, labelled by the group's
   * primary series. Off by default, so every series gets its own item.
   */
  collapseGroups?: boolean;
  /**
   * Append a static item explaining the comparison overlay whenever a series has
   * `options.type === 'comparison'`. Skipped when that series already has its own
   * item. Pass a string to replace the default label.
   */
  comparisonItem?: SeriesChartLegendConfig['comparisonItem'];
  /** One static item per comparison series instead; see `SeriesChartLegendConfig`. */
  comparisonSeriesItems?: SeriesChartLegendConfig['comparisonSeriesItems'];
  /** Each series' swatch color, by index, in place of its series color. */
  seriesColors?: string[];
}
/**
 * Hook to transform chart data into legend items
 * @param data        - The chart data to transform
 * @param options     - Configuration options for legend generation
 * @param legendShape - The shape type for legend items (string literal or React component)
 * @return Array of legend items ready for display
 */
export declare function useChartLegendItems<T extends SeriesData[] | DataPointDate[] | DataPointPercentageCalculated[]>(data: T, options?: ChartLegendOptions, legendShape?: LegendShape<SeriesData[], number>): BaseLegendItem[];
interface ChartInstanceRef {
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
type RenderTooltipParams<Datum extends object> = TooltipContextType<Datum> & {
  colorScale?: PickD3Scale<'ordinal', string, string>;
};
interface RenderTooltipGlyphProps<Datum extends object> extends GlyphProps<Datum> {
  glyphStyle?: SVGProps<SVGCircleElement>;
  isNearestDatum: boolean;
}
type TooltipPlacement = 'auto' | 'below-axis' | 'beside';
type CrosshairPaintProperty = 'stroke' | 'strokeWidth' | 'strokeOpacity' | 'strokeDasharray' | 'strokeLinecap' | 'opacity';
type CrosshairStyle = Pick<SVGProps<SVGLineElement>, CrosshairPaintProperty> & {
  className?: string;
  style?: Pick<CSSProperties, CrosshairPaintProperty>;
};
type XyChartTooltipProps<Datum extends object> = {
  renderTooltip: (params: RenderTooltipParams<Datum>) => ReactNode;
  renderGlyph?: (params: RenderTooltipGlyphProps<Datum>) => ReactNode;
  /**
   * Use below-axis placement for centered axis anchoring, or beside placement to avoid vertical flipping.
   * Below-axis ignores vertical bounds; beside placement clamps to them.
   * @default 'auto'
   */
  tooltipPlacement?: TooltipPlacement;
  /** Override the tooltip top anchor in SVG coordinates, including negative offsets. */
  tooltipAnchorTop?: number;
  /** Inline overrides on the tooltip surface; `unstyled` drops both. */
  style?: TooltipProps$1['style'];
  snapTooltipToDatumX?: boolean;
  snapTooltipToDatumY?: boolean;
  showVerticalCrosshair?: boolean;
  showHorizontalCrosshair?: boolean;
  showDatumGlyph?: boolean;
  showSeriesGlyphs?: boolean;
  verticalCrosshairStyle?: CrosshairStyle;
  horizontalCrosshairStyle?: CrosshairStyle;
  glyphStyle?: SVGProps<SVGCircleElement>;
  /**
   * Flip and clamp the tooltip box so it stays inside the nearest ancestor
   * that clips its overflow, or the viewport when there is none. The box may
   * leave the chart wrapper. (It used to keep a body-level portal inside the
   * viewport.)
   * Non-auto placements always apply their own bounds handling.
   * @default true
   */
  detectBounds?: boolean;
  /**
   * Stacking order of the tooltip box inside the chart wrapper, which isolates
   * its stacking context: the value never competes with page chrome outside
   * the chart.
   * @default 3
   */
  zIndex?: number;
  /**
   * @deprecated Accepted and ignored. The box renders inside the chart wrapper
   * and moves with it, so it needs no scroll tracking.
   */
  scroll?: boolean;
  /**
   * @deprecated Accepted and ignored. Nothing measures the box any more, so
   * there is no measurement to debounce.
   */
  debounce?: number;
  /**
   * @deprecated Accepted and ignored. No ResizeObserver is used.
   */
  resizeObserverPolyfill?: UseTooltipPortalOptions['polyfill'];
} & Omit<TooltipProps$1, 'left' | 'top' | 'children' | 'applyPositionStyle'>;
type LineChartAnnotationProps = {
  datum: DataPointDate;
  title: string;
  subtitle?: string;
  subjectType?: 'circle' | 'line-vertical' | 'line-horizontal';
  styles?: AnnotationStyles;
  testId?: string;
  renderLabel?: (props: {
    title: string;
    subtitle?: string;
  }) => ReactNode;
  renderLabelPopover?: (props: {
    title: string;
    subtitle?: string;
  }) => ReactNode;
};
type CurveType = 'smooth' | 'linear' | 'monotone';
type RenderLineGlyphProps<Datum extends object> = GlyphProps<Datum> & {
  glyphStyle?: SVGProps<SVGCircleElement>;
  position?: 'start' | 'end';
};
interface LineChartProps extends BaseChartProps<SeriesData[]>, SeriesVisibilityProps, CompactWhenShortProps {
  /**
   * Legend configuration. Supports `collapseGroups` on top of the shared options.
   */
  legend?: SeriesChartLegendConfig;
  withGradientFill: boolean;
  smoothing?: boolean;
  curveType?: CurveType;
  renderTooltip?: (params: RenderTooltipParams<DataPointDate> & {
    bucketInfo?: BucketInfo;
  }) => ReactNode;
  /**
   * Place the panel below the x-axis tick labels with a pointer at the datum x; horizontal bounds still apply.
   * @default 'auto'
   */
  tooltipPlacement?: 'auto' | 'below-axis';
  /**
   * Inline container styles; see Below-Axis Tooltips in stories/index.docs.mdx for content color overrides.
   */
  tooltipStyle?: CSSProperties;
  withStartGlyphs?: boolean;
  withEndGlyphs?: boolean;
  renderGlyph?: <Datum extends object>(props: GlyphProps<Datum>) => ReactNode;
  glyphStyle?: SVGProps<SVGCircleElement>;
  withLegendGlyph?: boolean;
  withTooltipCrosshairs?: {
    showVertical?: boolean;
    showHorizontal?: boolean;
    verticalStyle?: CrosshairStyle;
    horizontalStyle?: CrosshairStyle;
  };
  /**
   * Enable drag-to-zoom on the X axis. The user drags horizontally to
   * select a range; the X axis rescales to that range. A small reset
   * button appears in the top-right of the chart while zoomed.
   */
  zoomable?: boolean;
  /**
   * Whether the Y axis rescales to fit only the visible series when the set of
   * visible series changes — via the interactive legend or otherwise.
   * Defaults to `true` (the pre-existing behaviour). Set to `false` to pin the Y
   * axis to the full data extent so hiding series does not move the chart's
   * baseline — useful for comparison charts. Matches `AreaChart`.
   * @default true
   */
  rescaleYOnVisibilityChange?: boolean;
  children?: ReactNode;
}
type TooltipDatum = {
  key: string;
  /** The series' reading, or null when the bucket has none. */
  value: number | null;
};
interface AreaChartProps extends BaseChartProps<SeriesData[]>, SeriesVisibilityProps, SeriesEmphasisProps, CompactWhenShortProps {
  /**
   * Legend configuration. Supports `collapseGroups` on top of the shared options.
   */
  legend?: SeriesChartLegendConfig;
  /**
   * Whether series should be stacked on top of each other.
   * When false, series are rendered as overlapping filled areas.
   * @default true
   */
  stacked?: boolean;
  /**
   * Stack offset strategy when stacked is true. Mirrors d3-shape stack offsets.
   * - 'none' (default): values stack at their natural magnitude
   * - 'expand': values are normalized to the [0,1] range (percentage stacks)
   * - 'wiggle': used for streamgraphs
   * - 'silhouette': stack centered around zero
   */
  stackOffset?: 'none' | 'expand' | 'wiggle' | 'silhouette';
  /**
   * Smoothing using a Catmull-Rom curve. Ignored if `curveType` is set.
   */
  smoothing?: boolean;
  /**
   * Curve interpolation type. Takes precedence over `smoothing`.
   */
  curveType?: CurveType;
  /**
   * Custom tooltip renderer.
   */
  renderTooltip?: (params: RenderTooltipParams<DataPointDate> & {
    bucketInfo?: BucketInfo;
  }) => ReactNode;
  /**
   * Whether to show crosshair lines in the tooltip.
   */
  withTooltipCrosshairs?: {
    showVertical?: boolean;
    showHorizontal?: boolean;
  };
  /**
   * Fill opacity for the stacked areas. 0–1.
   * @default 0.85 when stacked, 0.4 when overlapping
   */
  fillOpacity?: number;
  /**
   * Whether to render a stroke (line) on top of each area.
   * @default false when stacked, true when overlapping
   */
  withStroke?: boolean;
  /**
   * Enable drag-to-zoom on the X axis. The user drags horizontally to
   * select a range; the X axis rescales to that range. A small reset
   * button appears in the top-right of the chart while zoomed.
   */
  zoomable?: boolean;
  /**
   * Whether the Y axis rescales to fit only the visible series when the set of
   * visible series changes — via the interactive legend or otherwise.
   * Defaults to `true`, matching LineChart. Set to `false` to pin the Y axis to
   * the full data extent so hiding series does not move the chart's baseline.
   * @default true
   */
  rescaleYOnVisibilityChange?: boolean;
  children?: ReactNode;
}
type ResponsiveConfig = {
  /**
   * The maximum width of the chart. Defaults to 1200.
   */
  maxWidth?: number;
  /**
   * The aspect ratio of the chart (height = width * aspectRatio).
   * When provided, the chart keeps this ratio and is contained within the
   * parent on both axes: it fills the available width and derives its height,
   * but if the parent is shorter than that derived height it shrinks both axes
   * to fit rather than overflowing. When it is narrower than the parent (the
   * height-constrained case) it is centered horizontally.
   * When omitted, the chart fills the parent container's height.
   */
  aspectRatio?: number;
  /**
   * Child render updates upon resize are delayed until debounceTime milliseconds after the last resize event is observed.
   */
  resizeDebounceTime?: number;
};
type AreaChartSubComponents = {
  Legend: typeof Legend;
};
type AreaChartBaseProps = Optional<AreaChartProps, 'width' | 'height' | 'size'>;
type AreaChartComponent = React.ForwardRefExoticComponent<AreaChartBaseProps & React.RefAttributes<ChartInstanceRef>> & AreaChartSubComponents;
type AreaChartResponsiveComponent = React.ForwardRefExoticComponent<AreaChartBaseProps & ResponsiveConfig & React.RefAttributes<ChartInstanceRef>> & AreaChartSubComponents;
declare const AreaChart: AreaChartComponent;
declare const AreaChartResponsive: AreaChartResponsiveComponent;
type BandHighlightSelection = {
  datum: DataPointDate;
  key: string;
  index: number;
  x: number;
  y: number;
  width: number;
  height: number;
};
interface BarChartProps extends BaseChartProps<SeriesData[]>, SeriesVisibilityProps, SeriesEmphasisProps, CompactWhenShortProps {
  /**
   * Legend configuration. Supports `collapseGroups` on top of the shared options.
   */
  legend?: SeriesChartLegendConfig;
  renderTooltip?: (params: RenderTooltipParams<DataPointDate>) => ReactNode;
  /** Place the tooltip beside its category without vertical flipping. */
  tooltipPlacement?: 'auto' | 'beside';
  /** Tooltip top anchor in SVG coordinates; negative offsets are supported. */
  tooltipAnchorTop?: number;
  /** Inline styles merged over the tooltip box defaults. */
  tooltipStyle?: CSSProperties;
  /** CSS class for each primary bar, in addition to visx-bar. */
  barClassName?: (datum: DataPointDate) => string | undefined;
  orientation?: 'horizontal' | 'vertical';
  /** Defaults to `grouped`. */
  layout?: BarChartLayout;
  withPatterns?: boolean;
  showZeroValues?: boolean;
  /** Highlight the active band across the plot when tooltips are enabled. */
  withBandHighlight?: boolean;
  /** Receive active band bounds in SVG coordinates, or null when dismissed. */
  onBandHighlightChange?: (selection: BandHighlightSelection | null) => void;
  /**
   * As `SeriesEmphasisProps` describes it; the stacked layout's comparison total stays while
   * the emphasized series has a comparison in it.
   */
  emphasizedSeries?: string | null;
  children?: ReactNode;
}
type BarChartBaseProps = Optional<BarChartProps, 'width' | 'height' | 'size'>;
interface BarChartSubComponents {
  Legend: ComponentType<React.ComponentProps<typeof Legend>>;
}
type BarChartComponent = FC<BarChartBaseProps> & BarChartSubComponents;
type BarChartResponsiveComponent = FC<BarChartBaseProps & ResponsiveConfig> & BarChartSubComponents;
declare const BarChart: BarChartComponent;
declare const BarChartResponsive: BarChartResponsiveComponent;
type GetBarColors = (series: SeriesData[], options?: {
  layout?: BarChartLayout;
}) => string[];
/**
 * Reads the colors `BarChart` fills series with, so a custom tooltip or legend can match the bars.
 *
 * @return A function from series and a layout to each series' bar color, by index.
 */
export declare function useBarColors(): GetBarColors;
/** The `key` a stacked layout draws its comparison total under, and hands to its callbacks. */
export declare const COMPARISON_TOTAL_KEY = "a8c-charts-comparison-total";
type BarLegendOptions = Omit<ChartLegendOptions, 'seriesColors'> & {
  /** The layout the bars are drawn in. Unset, the items are the chart legend's own. */
  layout?: BarChartLayout;
};
/**
 * Builds legend items that match `BarChart`'s bars in a layout, for a custom legend or a chart's own.
 *
 * @param allData     - The chart's series; those the layout does not draw get no item.
 * @param options     - The legend options, and the layout the bars are drawn in.
 * @param legendShape - The shape of the legend swatches.
 * @return The legend items.
 */
export declare function useBarLegendItems(allData: SeriesData[], options?: BarLegendOptions, legendShape?: LegendShape<SeriesData[], number>): BaseLegendItem[];
interface BarListChartProps extends Exclude<BarChartProps, 'orientation' | 'size' | 'gridVisibility'> {
  /** Bar lists are always horizontal, and horizontal bars ignore `compactWhenShort`. */
  compactWhenShort?: never;
  options?: {
    /**
     * Scale for the y axis. Exclude the type property.
     */
    yScale: Omit<ScaleOptions, 'type'>;
    /**
     * Scale for the x axis. Exclude the type property.
     */
    xScale: Omit<ScaleOptions, 'type'>;
    /**
     * Formatter for the label.
     */
    labelFormatter?: (value: string) => string;
    /**
     * Formatter for the value.
     */
    valueFormatter?: (value: number) => string;
    /**
     * y offset of the label and value. Default is based on the number of series, automatically computed.
     */
    yOffset?: number;
    /**
     * x position of the label.
     */
    labelPosition?: number;
    /**
     * x position of the value.
     */
    valuePosition?: number;
    /**
     * Custom render function for the label.
     */
    labelComponent?: ComponentType<RenderLabelProps>;
    /**
     * Custom render function for the value.
     */
    valueComponent?: ComponentType<RenderValueProps>;
  };
}
interface RenderLabelProps {
  textProps: TextProps;
  x: number;
  y: number;
  label: string;
  formatter: (value: string) => string;
}
interface RenderValueProps {
  textProps: TextProps;
  x: number;
  y: number;
  value: number;
  /**
   * Original data
   */
  data: SeriesData[];
  /**
   * Index of the data point
   */
  index: number;
  formatter: (value: number) => string;
}
declare const BarListChart: FC<BarListChartProps>;
declare const BarListChartResponsive: ({ resizeDebounceTime, maxWidth, aspectRatio, size, width, height, ...chartProps }: Omit<BarListChartProps, "height" | "size" | "width"> & {
  width?: number;
  height?: number;
  size?: number;
} & ResponsiveConfig) => import("react").JSX.Element;
/**
 * Represents a single step in the conversion funnel
 */
interface FunnelStep {
  /** Step identifier */
  id: string;
  /** Display label for the step */
  label: string;
  /** Conversion rate as percentage (0-100) */
  rate: number;
  /** Absolute count (optional, for tooltip/details) */
  count?: number;
}
/**
 * Render prop for customizing step labels
 */
interface StepLabelRenderProps {
  step: FunnelStep;
  index: number;
  className?: string;
}
/**
 * Render prop for customizing step rates
 */
interface StepRateRenderProps {
  step: FunnelStep;
  index: number;
  className?: string;
}
/**
 * Render prop for customizing the entire main metric section
 */
interface MainMetricRenderProps {
  mainRate: number;
  changeIndicator?: string;
  className?: string;
  changeColor?: string;
}
/**
 * A labeled line in a funnel step's tooltip
 */
interface FunnelTooltipRow {
  label: string;
  value: string;
}
/**
 * What a funnel step's tooltip shows below or beside the step's name. Screen readers read the same content after the name.
 */
interface FunnelTooltipContent {
  /** Shown on the name's line, e.g. the step's count */
  value?: string;
  /** Labeled lines below the name */
  rows?: FunnelTooltipRow[];
}
/**
 * Render prop for customizing tooltip content
 */
interface TooltipRenderProps {
  step: FunnelStep;
  index: number;
  /** The step's tooltip content. Screen readers read the whole rendered tooltip as the step's description. */
  content: FunnelTooltipContent;
  top: number;
  left: number;
  /** @deprecated The tooltip box draws the package surface; this is no longer set. */
  className?: string;
}
/**
 * Props for the ConversionFunnelChart component
 */
interface ConversionFunnelChartProps extends Pick<BaseChartProps, 'className' | 'chartId' | 'animation' | 'ariaLabel'> {
  /** Main conversion rate to highlight */
  mainRate: number;
  /** Change indicator (e.g., +2%, -1.5%) */
  changeIndicator?: string;
  /** Array of funnel steps */
  steps: FunnelStep[];
  /** Whether the chart is in loading state */
  loading?: boolean;
  /** Height of the chart container. Accepts a number (pixels) or CSS string (e.g., "400px", "100%"). Falls back to style.height if set, otherwise defaults to "100%". */
  height?: string | number;
  /** Custom styling */
  style?: React.CSSProperties;
  /** Custom render function for step labels */
  renderStepLabel?: (props: StepLabelRenderProps) => React.ReactNode;
  /** Custom render function for step rates */
  renderStepRate?: (props: StepRateRenderProps) => React.ReactNode;
  /** Custom render function for the entire main metric section */
  renderMainMetric?: (props: MainMetricRenderProps) => React.ReactNode;
  /** Custom render function for tooltip content */
  renderTooltip?: (props: TooltipRenderProps) => React.ReactNode;
  /** What each step's tooltip shows, which screen readers also read after the step's name. Defaults to the count and the conversion rate. */
  getTooltipContent?: (step: FunnelStep, index: number) => FunnelTooltipContent;
  /** Inline styles merged over the tooltip box defaults. */
  tooltipStyle?: React.CSSProperties;
}
/**
 * ConversionFunnelChart component with provider wrapper
 *
 * @param props - Component props
 * @return JSX element representing the conversion funnel chart
 */
declare const ConversionFunnelChartWithProvider: FC<ConversionFunnelChartProps>;
/**
 * Region to display on the map.
 * Use 'world' for global view or any ISO 3166-1 alpha-2 country code
 * (e.g., 'US' for United States, 'CA' for Canada).
 */
type GeoRegion = 'world' | (string & {});
/**
 * Resolution level for the map.
 * - 'countries': Country-level (default for 'world')
 * - 'provinces': State/province level (use with specific region like 'US')
 * - 'metros': Metropolitan areas (US only)
 */
type GeoResolution = 'countries' | 'provinces' | 'metros';
/**
 * How the map plots its rows.
 * - 'regions': Shades each area the rows name
 * - 'markers': Draws a sized, colored circle per row; a row can name a place or give `[ latitude, longitude ]` as its first two columns
 */
type GeoDisplayMode = 'regions' | 'markers';
interface GeoChartError {
  id?: string;
  message?: string;
  detailedMessage?: string;
  options?: Record<string, unknown>;
}
interface GeoChartProps extends Pick<BaseChartProps, 'className' | 'chartId' | 'ariaLabel' | 'width' | 'height'> {
  /**
   * Data in Google Charts native format for maximum flexibility.
   * First row contains column headers, subsequent rows contain data.
   *
   * Country identifiers can be either full country names or ISO 3166-1 alpha-2 codes
   * (e.g., 'United States' or 'US').
   */
  data: GeoData;
  /**
   * Region to display. Use 'world' for global view, 'US' for United States,
   * or any ISO 3166-1 alpha-2 country code.
   * @default 'world'
   */
  region?: GeoRegion;
  /**
   * Resolution level for the map.
   * - 'countries': Country-level (default for 'world')
   * - 'provinces': State/province level (use with specific region like 'US')
   * - 'metros': Metropolitan areas (US only)
   * @default 'countries'
   */
  resolution?: GeoResolution;
  /**
   * How the map plots its rows: shaded areas, or one marker per row.
   * @default 'regions'
   */
  displayMode?: GeoDisplayMode;
  /**
   * ISO 3166-1 alpha-2 code of the country whose viewpoint sets the disputed borders
   * (e.g., 'IN' draws Kashmir as India shows it). Google's default borders apply when omitted.
   */
  domain?: string;
  /**
   * Callback fired when Google Charts emits a chart error.
   */
  onError?: (error: GeoChartError) => void;
  /**
   * Optional render function for the loading placeholder.
   * Called while Google Charts is loading.
   */
  renderPlaceholder?: () => React.ReactNode;
}
declare const GeoChartWithProvider: FC<GeoChartProps>;
declare const GeoChartResponsive: ({ resizeDebounceTime, maxWidth, aspectRatio, size, width, height, ...chartProps }: Omit<GeoChartProps, "height" | "size" | "width"> & {
  width?: number;
  height?: number;
  size?: number;
} & ResponsiveConfig) => import("react").JSX.Element;
/** A single heatmap cell. `value: null` marks an empty cell, as does a zero when no value is negative. */
type HeatmapCell = {
  /** Per-cell label used in the tooltip / accessible name. */
  label?: string;
  value: number | null;
  /**
   * Leave the cell's grid slot empty: nothing is painted and the cell is
   * skipped by hover and keyboard navigation, while the slot keeps its
   * place so the rest of the grid doesn't shift. For calendar edges, where
   * days completing the first/last week fall outside the covered range.
   */
  hidden?: boolean;
  /**
   * Paint the cell as a faded empty slot that carries no claim about the day:
   * it is set apart from a measured day that scored zero, and skipped by
   * hover, tooltips, keyboard navigation and the accessibility tree. For grid
   * filler — slots drawn only so a short range still fills its container,
   * which were never measured.
   */
  placeholder?: boolean;
  /**
   * The cell covers a period the data does not fill — a launch month, or a
   * month still running. It is left out of the color scale and painted as a
   * hatch, so it is not read as a quiet period, while keeping its value,
   * tooltip, accessible name and place in keyboard navigation.
   */
  partial?: boolean;
};
/** A heatmap column (rendered left→right); its cells render top→bottom. */
type HeatmapColumn = {
  /** x-axis label for this column. Empty/omitted renders blank. */
  label?: string;
  data: HeatmapCell[];
  /**
   * A per-row roll-up such as a total or an average. Left out of the color
   * scale, drawn unfilled with its figure always printed, on an `auto` track
   * one gap apart from the data beside it. The chart never computes it.
   */
  summary?: boolean;
};
/** A run of consecutive columns sharing one label beneath the grid. */
type HeatmapColumnGroup = {
  label: string;
  /** Columns covered; a positive integer. */
  span: number;
};
type HeatmapTooltipData = {
  value: number | null;
  rowLabel?: string;
  columnLabel?: string;
  /** Label of the column group the cell falls in, if any. */
  groupLabel?: string;
  cellLabel?: string;
  /** The cell's period is unfinished; the default tooltip says so after the name. */
  partial?: boolean;
  row: number;
  column: number;
};
interface HeatmapChartProps extends Omit<BaseChartProps<HeatmapColumn[]>, 'showLegend' | 'legend' | 'gridVisibility'> {
  /** y-axis labels by row index. Empty entries render blank. */
  rowLabels?: string[];
  /**
   * Consecutive runs of columns sharing one label beneath the grid, set one
   * group gap apart. Runs from the first column; columns past the last group
   * stay ungrouped. Ignored, with a warning, when a span is not a positive
   * integer or the spans reach past the last column.
   */
  columnGroups?: HeatmapColumnGroup[];
  /**
   * How the arrow keys move the selection. `grid` steps across the whole grid.
   * `calendar` reads each column group as a page: Left/Right by one cell (wrapping
   * to the next row, then the next group), Up/Down by one row into the neighboring
   * group past the edge, Page Up/Down by one group. Default `grid`.
   */
  keyboardNavigation?: 'grid' | 'calendar';
  /** Compact mode: hide in-cell values, tighten gap, thin axis labels. Default false. */
  compact?: boolean;
  /** Compact mode only: grow the cells to fill the chart's box, wrapping the column groups onto more rows when that makes them larger. Default false. */
  fitCells?: boolean;
  /** Render the numeric value inside each cell. Default `! compact`. */
  showValues?: boolean;
  /**
   * Cap a cell's width (px) in non-compact mode. Cells grow up to the cap
   * and stop instead of splitting the whole container width, so sparse
   * ranges don't produce oversized cells; narrow containers still shrink
   * them. Ignored in compact mode, which uses a fixed cell size.
   */
  maxCellWidth?: number;
  /**
   * Cap a cell's height (px) in non-compact mode. Applying this cap
   * content-sizes the chart vertically so rows do not absorb unused height.
   * Ignored in compact mode, which uses a fixed cell size.
   */
  maxCellHeight?: number;
  /**
   * Floor a cell's width (px) in non-compact mode. Below it the grid stops
   * shrinking and overflows its container instead, so a scrollable wrapper
   * can take over for long ranges. Default 0 (cells shrink freely).
   */
  minCellWidth?: number;
  /** Floor a cell's height (px) in non-compact mode; see `minCellWidth`. */
  minCellHeight?: number;
  /**
   * Color the cell scale is built from, deepened at the highest value toward 9:1
   * against the background. Defaults to the first series palette slot,
   * `--a8c-charts-color-series-1`.
   */
  primaryColor?: string;
  /**
   * How a value picks its color, from the docs' comparison of the three.
   * `linear`: by distance between the lowest and highest value. `log`: by
   * distance in log space, on five steps; falls back to `linear` with a
   * warning when a value is at or below zero. `buckets`: by rank, about a
   * fifth of the cells per step. Default `linear`.
   */
  scale?: 'buckets' | 'linear' | 'log';
  renderTooltip?: (data: HeatmapTooltipData) => ReactNode;
  /** @deprecated Every tooltip draws on the package tooltip surface; this prop has no effect. */
  tooltipVariant?: 'light' | 'dark';
  /** Inline styles merged onto the tooltip box, over the surface's own. */
  tooltipStyle?: CSSProperties;
  children?: ReactNode;
}
type CalendarHeatmapResult = {
  data: HeatmapColumn[];
  rowLabels: string[];
};
type CalendarHeatmapOptions = {
  weekStartsOn?: 0 | 1;
  /**
   * Mark the days completing the first and last week outside the series' span as
   * hidden cells rather than blank ones, giving the calendar ragged edges. Days
   * inside the span stay blank even where the series has no entry.
   */
  hideOutOfRangeDays?: boolean;
  /**
   * Draw the grid over this span (`yyyy-MM-dd` bounds) instead of the series' own.
   * Days inside the grid but outside the series become placeholder cells: painted,
   * but reporting nothing, since they were never measured. A start bound opens from
   * the beginning of its week, and bounds narrower than the series are ignored.
   */
  gridSpan?: {
    start?: string;
    end?: string;
  };
  /** BCP-47 tag the labels are written in. Defaults to the runtime's locale. */
  locale?: string;
  /**
   * IANA zone the series' instants are bucketed into days in. Defaults to the
   * runtime's zone. A `dateString` carrying no offset is taken as written.
   */
  timeZone?: string;
};
type MonthCalendarHeatmapRange = {
  /** First measured day, `yyyy-MM-dd`. */
  start: string;
  /** Last measured day, `yyyy-MM-dd`, inclusive. */
  end: string;
};
type MonthCalendarHeatmapOptions = {
  /** 0 = Sunday, 1 = Monday. Default 1. */
  weekStartsOn?: 0 | 1;
  /** BCP-47 tag the month and day labels are written in. Defaults to the runtime's locale. */
  locale?: string;
};
type MonthCalendarHeatmapResult = {
  /** For `HeatmapChart`'s `data`: 7 columns per month, 6 cells each. */
  data: HeatmapColumn[];
  /** For `HeatmapChart`'s `columnGroups`: one per month, in order. */
  columnGroups: HeatmapColumnGroup[];
};
interface HeatmapLegendProps {
  /**
   * Number of color swatches in the scale, not counting the empty-cell swatch.
   * Default 5. Under the `buckets` and `log` scales a cell paints on exactly
   * those five steps, so the legend keeps them and a different count here is
   * ignored with a warning. The `linear` scale is continuous, so there the
   * count is free.
   */
  steps?: number;
  /**
   * `swatches` spaces the steps out as cell-sized squares; `bar` joins them
   * into one continuous band with rounded ends. Default `swatches`.
   */
  variant?: 'swatches' | 'bar';
  lessLabel?: string;
  moreLabel?: string;
}
declare const HeatmapLegend: FC<HeatmapLegendProps>;
interface HeatmapChartSubComponents {
  Legend: typeof HeatmapLegend;
}
declare const HeatmapChart: FC<HeatmapChartProps> & HeatmapChartSubComponents;
declare const HeatmapChartResponsive: FC<HeatmapChartProps & ResponsiveConfig> & HeatmapChartSubComponents;
/**
 * Lay a day-bucketed series out as calendar columns.
 *
 * @param series  - Points to bucket.
 * @param options - Grid shape, plus the locale and zone to read days in.
 * @return Columns and row labels for `HeatmapChart`.
 */
export declare const buildCalendarHeatmapData: (series: DataPointDate[], options?: CalendarHeatmapOptions) => CalendarHeatmapResult;
/**
 * Lay a day-keyed map out as one month calendar per month, weekdays across and
 * weeks down, for `HeatmapChart` with `columnGroups`.
 *
 * @param valueByDay - Value per `yyyy-MM-dd`. A missing day is `null`.
 * @param range      - The measured days; every month from `start`'s through `end`'s is drawn.
 * @param options    - Week start and label locale.
 * @return Columns and one group per month; empty for an invalid or reversed range.
 */
export declare const buildMonthCalendarHeatmapData: (valueByDay: Record<string, number | null>, range: MonthCalendarHeatmapRange, options?: MonthCalendarHeatmapOptions) => MonthCalendarHeatmapResult;
/**
 * `buildCalendarHeatmapData` with the locale and zone taken from
 * `GlobalChartsProvider` where the caller names neither.
 *
 * @param series  - Points to bucket. Held by reference, so a caller that rebuilds it each render defeats the memo.
 * @param options - As for `buildCalendarHeatmapData`; `locale` and `timeZone` win over the provider.
 * @return Columns and row labels for `HeatmapChart`.
 */
export declare const useCalendarHeatmapData: (series: DataPointDate[], options?: CalendarHeatmapOptions) => CalendarHeatmapResult;
/**
 * `buildMonthCalendarHeatmapData` with the locale taken from `GlobalChartsProvider`
 * where the caller names none.
 *
 * @param valueByDay - Value per `yyyy-MM-dd`. Held by reference, so a caller that rebuilds it each render defeats the memo.
 * @param range      - As for `buildMonthCalendarHeatmapData`.
 * @param options    - As for `buildMonthCalendarHeatmapData`; `locale` wins over the provider.
 * @return Columns and groups for `HeatmapChart`.
 */
export declare const useMonthCalendarHeatmapData: (valueByDay: Record<string, number | null>, range: MonthCalendarHeatmapRange, options?: MonthCalendarHeatmapOptions) => MonthCalendarHeatmapResult;
type LeaderboardFigureColumn = {
  /**
   * The key of the column's figure in each entry's `figures`.
   */
  id: string;
  /**
   * The column's name, read out before its figure and its change.
   */
  label: string;
  /**
   * Formats the figure, without its name. Defaults to `valueFormatter`.
   */
  format?: (value: number) => ReactNode;
};
interface LeaderboardChartProps extends Pick<BaseChartProps<LeaderboardEntry>, 'className' | 'showLegend' | 'legend' | 'chartId' | 'width' | 'height' | 'size' | 'gap' | 'animation' | 'ariaLabel'> {
  /**
   * Entries to display. Declared here rather than picked, since the base type
   * would split the entry union into one array type per member.
   */
  data: LeaderboardEntry[];
  /**
   * Whether to show comparison data
   */
  withComparison?: boolean;
  /**
   * Whether to overlay the label on top of bar
   */
  withOverlayLabel?: boolean;
  /**
   * How a negative value draws: `diverge` puts every row on a shared zero point, `clamp` draws it as an empty bar.
   * @default 'diverge'
   */
  negativeBars?: 'diverge' | 'clamp';
  /**
   * Primary color for current period bars
   */
  primaryColor?: string;
  /**
   * Secondary color for comparison period bars
   */
  secondaryColor?: string;
  /**
   * Formatter for values. May return an element, e.g. to attach a tooltip.
   */
  valueFormatter?: (value: number) => ReactNode;
  /**
   * Formatter for delta values
   */
  deltaFormatter?: (value: number) => string;
  /**
   * Columns drawn after the value, each with its change when comparing, in this order. An
   * entry without a column's figure leaves its cells blank.
   */
  figureColumns?: LeaderboardFigureColumn[];
  /**
   * Whether the chart is in loading state
   */
  loading?: boolean;
  /**
   * Show only complete rows that fit the chart height instead of scrolling.
   *
   * Requires a container that constrains the chart's height; otherwise every
   * row fits. Refits are debounced with the parent resize on the responsive
   * export, so `LeaderboardChartUnresponsive` tracks a live drag more closely.
   * @default false
   */
  fitRows?: boolean;
  /**
   * With `fitRows`, builds the one row that stands in for the rows hidden for lack of room,
   * e.g. an "Other" row summing them. It takes the place of the first hidden row.
   */
  getOverflowEntry?: (hiddenEntries: LeaderboardEntry[]) => LeaderboardEntry;
  /**
   * Custom styling for the chart container
   */
  style?: React.CSSProperties & {
    '--a8c-charts-border-radius-leaderboard-bar'?: string;
  };
  /**
   * Custom labels for legend items
   */
  legendLabels?: {
    /**
     * Label for primary period data
     */
    primary?: string;
    /**
     * Label for comparison period data (only used when withComparison is true)
     */
    comparison?: string;
  };
  /**
   * Child components for composition API
   */
  children?: ReactNode;
}
declare const LeaderboardChart: FC<LeaderboardChartProps> & {
  Legend: import("react").ForwardRefExoticComponent<Omit<BaseLegendProps, "items"> & {
    items?: BaseLegendItem[];
    chartId?: string;
  } & import("react").RefAttributes<HTMLDivElement>>;
};
declare const LeaderboardChartResponsive: (({ resizeDebounceTime, maxWidth, aspectRatio, size, width, height, ...chartProps }: Omit<LeaderboardChartProps, "height" | "size" | "width"> & {
  width?: number;
  height?: number;
  size?: number;
} & ResponsiveConfig) => import("react").JSX.Element) & {
  Legend: import("react").ForwardRefExoticComponent<Omit<BaseLegendProps, "items"> & {
    items?: BaseLegendItem[];
    chartId?: string;
  } & import("react").RefAttributes<HTMLDivElement>>;
};
/**
 * Hook to create legend items from leaderboard data
 * @param root0                         - Configuration object
 * @param root0.data                    - Array of leaderboard entries
 * @param root0.primaryColor            - Primary color override
 * @param root0.secondaryColor          - Secondary color override
 * @param root0.withComparison          - Whether comparison data is shown
 * @param root0.withOverlayLabel        - Whether to overlay the label on top of the bar
 * @param root0.legendLabels            - Custom labels for legend items
 * @param root0.legendLabels.primary    - Label for primary period data
 * @param root0.legendLabels.comparison - Label for comparison period data
 * @return Array of legend items for the leaderboard chart
 */
export declare function useLeaderboardLegendItems({ data, primaryColor, secondaryColor, withComparison, withOverlayLabel, legendLabels }: {
  data: LeaderboardEntry[];
  primaryColor?: string;
  secondaryColor?: string;
  withComparison: boolean;
  withOverlayLabel: boolean;
  legendLabels?: {
    primary?: string;
    comparison?: string;
  };
}): BaseLegendItem[];
interface LineChartAnnotationsProps {
  children?: ReactNode;
}
declare const LineChartAnnotationsOverlay: FC<LineChartAnnotationsProps>;
declare const LineChartAnnotation: FC<LineChartAnnotationProps>;
type LineChartAnnotationComponents = {
  AnnotationsOverlay: typeof LineChartAnnotationsOverlay;
  Annotation: typeof LineChartAnnotation;
  Legend: typeof Legend;
};
type LineChartBaseProps = Optional<LineChartProps, 'width' | 'height' | 'size'>;
type LineChartComponent = React.ForwardRefExoticComponent<LineChartBaseProps & React.RefAttributes<ChartInstanceRef>> & LineChartAnnotationComponents;
type LineChartResponsiveComponent = React.ForwardRefExoticComponent<LineChartBaseProps & ResponsiveConfig & React.RefAttributes<ChartInstanceRef>> & LineChartAnnotationComponents;
declare const LineChart: LineChartComponent;
declare const LineChartResponsive: LineChartResponsiveComponent;
/**
 * Base interface for chart subcomponents in the composition API
 */
interface BaseChartSubComponents {
  Legend: ComponentType<React.ComponentProps<typeof Legend>>;
  SVG: FC<PropsWithChildren>;
  HTML: FC<PropsWithChildren>;
}
/**
 * Type helper for creating chart components with composition API
 * @template TProps - The props type for the chart component
 * @template TSubComponents - Additional subcomponents beyond the base ones
 */
type ChartComponentWithComposition<TProps, TSubComponents extends BaseChartSubComponents = BaseChartSubComponents> = FC<TProps> & TSubComponents;
/**
 * Parameters passed to the renderTooltip function for pie charts.
 */
type PieChartRenderTooltipParams = {
  /**
   * The data point being hovered, including label, value, and calculated percentage.
   */
  tooltipData: DataPointPercentageCalculated;
};
interface PieChartProps extends BaseChartProps<DataPointPercentage[]> {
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
/**
 * Parameters passed to the renderTooltip function for semi-circle charts.
 */
type PieSemiCircleChartRenderTooltipParams = {
  /**
   * The data point being hovered, including label, value, and calculated percentage.
   */
  tooltipData: DataPointPercentageCalculated;
};
interface PieSemiCircleChartProps extends BaseChartProps<DataPointPercentage[]> {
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
type ArcData = PieProvidedProps<DataPointPercentageCalculated>['arcs'][number];
declare const PieSemiCircleChart: PieSemiCircleChartComponent;
declare const PieSemiCircleChartResponsive: PieSemiCircleChartResponsiveComponent;
type SparklineDataPoint = number;
type GradientConfig = {
  /**
   * Start color for gradient (defaults to color prop)
   */
  from?: string;
  /**
   * End color for gradient (defaults to `--a8c-charts-color-background`)
   */
  to?: string;
  /**
   * Start opacity (0-1)
   * @default 0.5
   */
  fromOpacity?: number;
  /**
   * End opacity (0-1)
   * @default 0.0
   */
  toOpacity?: number;
};
interface SparklineProps {
  /**
   * Array of numeric values to plot
   * @example [10, 25, 15, 30, 22, 35]
   */
  data: SparklineDataPoint[];
  /**
   * Width of the sparkline in pixels
   * @default 100
   */
  width?: number;
  /**
   * Height of the sparkline in pixels
   * @default 40
   */
  height?: number;
  /**
   * Size (used by responsive variant, equivalent to width for square charts)
   */
  size?: number;
  /**
   * Color for the line stroke (hex or CSS color)
   * @default The first series palette color (`--a8c-charts-color-series-1`)
   */
  color?: string;
  /**
   * Line stroke width in pixels
   * @default 1
   */
  strokeWidth?: number;
  /**
   * Whether to render the gradient fill beneath the line
   * @default true
   */
  withGradientFill?: boolean;
  /**
   * Gradient configuration for area fill
   * If not provided, uses color prop with default opacity values
   */
  gradient?: GradientConfig;
  /**
   * Additional CSS class name
   */
  className?: string;
  /**
   * Chart ID for unique gradient/element identification
   */
  chartId?: string;
  /**
   * Margin around the chart
   * @default { top: 2, right: 2, bottom: 2, left: 2 }
   */
  margin?: {
    top?: number;
    right?: number;
    bottom?: number;
    left?: number;
  };
  /**
   * Enable entry animation on initial render
   * Creates a rising effect where the line scales up from the bottom.
   * Automatically respects user's prefers-reduced-motion system setting.
   * @default false
   */
  animation?: boolean;
}
/**
 * Sparkline - A minimal line chart for inline data visualization.
 *
 * Sparklines are compact charts designed to be embedded inline with text or
 * displayed in small spaces like table cells or dashboards. They show trends
 * without axes, labels, or other chart chrome.
 *
 * This component is built on top of LineChart with preconfigured settings
 * for minimal display (no axes, grid, tooltips, or legend).
 */
declare const SparklineUnresponsive: import("react").ForwardRefExoticComponent<SparklineProps & import("react").RefAttributes<HTMLDivElement>>;
/**
 * Responsive Sparkline chart component
 */
declare const Sparkline: ({ resizeDebounceTime, maxWidth, aspectRatio, size, width, height, ...chartProps }: Omit<SparklineProps, "height" | "size" | "width"> & {
  width?: number;
  height?: number;
  size?: number;
} & ResponsiveConfig) => import("react").JSX.Element;
type TooltipProps = {
  data: {
    label: string;
    value: number;
  };
};
type TooltipData = {
  label: string;
  value: number;
  valueDisplay?: string;
};
type TooltipComponentProps = {
  data: TooltipData;
  className?: string;
};
type TooltipCommonProps = {
  /** @deprecated Position the box with `style`, or use `TooltipBox`. */
  top?: number;
  /** @deprecated Position the box with `style`, or use `TooltipBox`. */
  left?: number;
  style?: CSSProperties;
  className?: string;
  /**
   * Whether to render the tooltip container div. When false, only renders the content.
   * @deprecated Render the content directly; `TooltipBox` draws the box.
   * @default true
   */
  renderContainer?: boolean;
};
type DefaultDataTooltip = {
  /** @deprecated Pass the content as children, or use `TooltipBox`. */
  data: TooltipData;
  /** @deprecated Pass the content as children, or use `TooltipBox`. */
  component?: ComponentType<TooltipComponentProps>;
  children?: never;
};
type CustomTooltip = {
  children: ReactNode;
  data?: never;
  component?: never;
};
type BaseTooltipProps = TooltipCommonProps & (DefaultDataTooltip | CustomTooltip);
/**
 * A tooltip box with children or `label: value` content. Prefer `TooltipBox`.
 *
 * @param props                 - Tooltip props.
 * @param props.data            - Data for the default content.
 * @param props.top             - Deprecated vertical position.
 * @param props.left            - Deprecated horizontal position.
 * @param props.component       - Deprecated content component.
 * @param props.children        - Tooltip content.
 * @param props.className       - Class name passed to the content component.
 * @param props.style           - Styles for the box.
 * @param props.renderContainer - Deprecated; render the content alone when false.
 * @return The tooltip.
 */
export declare const BaseTooltip: ({ data, top, left, component: Component, children, className, style, renderContainer }: BaseTooltipProps) => string | number | bigint | true | import("react").JSX.Element | Iterable<ReactNode> | Promise<string | number | bigint | boolean | Iterable<ReactNode> | import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>> | import("react").ReactPortal>;
type FlattenedTooltipData = {
  datum: DataPointDate;
  seriesLabel: string;
  seriesIndex: number;
  dataPointIndex: number;
};
/** The XY chart tooltip that LineChart, AreaChart and BarChart render; place it inside a visx `XYChart`. */
interface XYChartTooltipProps extends Omit<XyChartTooltipProps<DataPointDate>, 'renderTooltip'> {
  renderTooltip?: (params: RenderTooltipParams<DataPointDate>) => ReactNode;
  selectedIndex?: number | undefined;
  tooltipRef?: (element: HTMLDivElement | null) => void;
  keyboardFocusedClassName?: string;
  /**
   * Flattened tooltip data prepared by parent component
   * Each index corresponds to one tooltip to show
   */
  tooltipData?: FlattenedTooltipData[];
  /**
   * For line charts: series data to show every series at the selected date
   * When provided, shows all series instead of individual tooltips
   */
  series?: SeriesData[];
  /**
   * Whether to combine tooltip information from multiple series into a single tooltip. This is useful for line charts.
   * Or to show individual tooltips for each series. This is useful for bar charts.
   */
  mode?: 'individual' | 'group';
}
export declare const XYChartTooltip: React.FC<XYChartTooltipProps>;
/** @deprecated Use `XYChartTooltip`. */
export declare const AccessibleTooltip: import("react").FC<XYChartTooltipProps>;
type TooltipBoxProps = HTMLAttributes<HTMLDivElement> & {
  /** Drop the chart surface, scope class and dark theme, leaving a bare box. */
  unstyled?: boolean;
};
/**
 * The chart tooltip box: the dark surface every chart tooltip draws. It does not position itself; place it with `style` or a wrapper.
 *
 * @param props          - Div attributes, plus `unstyled`.
 * @param props.unstyled - Drop the surface, scope class and theme.
 * @param ref            - Forwarded to the box element.
 * @return The tooltip box.
 */
export declare const TooltipBox: import("react").ForwardRefExoticComponent<HTMLAttributes<HTMLDivElement> & {
  /** Drop the chart surface, scope class and dark theme, leaving a bare box. */
  unstyled?: boolean;
} & import("react").RefAttributes<HTMLDivElement>>;
/**
 * The direction of the trend
 */
type TrendDirection = 'up' | 'down' | 'neutral';
/**
 * Props for the TrendIndicator component
 */
type TrendIndicatorProps = {
  /**
   * The direction of the trend (up, down, or neutral)
   */
  direction: TrendDirection;
  /**
   * The value to display (e.g., "14%", "+$500", "2.5k")
   */
  value: string | number;
  /**
   * Additional CSS class name
   */
  className?: string;
  /**
   * Inline styles
   */
  style?: CSSProperties;
  /**
   * Whether to show the directional icon
   * @default true
   */
  showIcon?: boolean;
};
/**
 * TrendIndicator displays a directional trend with a value.
 * Used to show percentage changes or growth metrics.
 *
 * @param {TrendIndicatorProps} props - Component props
 * @return {JSX.Element} The rendered trend indicator
 */
export declare function TrendIndicator({ direction, value, className, style, showIcon }: TrendIndicatorProps): JSX.Element;
/** How much of a series shows while `emphasizedSeries` brings another one out. */
export declare const DIMMED_SERIES_OPACITY = 0.25;
interface ChartRegistration {
  legendItems: BaseLegendItem[];
  chartType: ChartType;
  metadata?: Record<string, unknown>;
}
type GetElementStylesParams = {
  index: number;
  data?: SeriesData | DataPointPercentage;
  overrideColor?: string;
  legendShape?: LegendShape<SeriesData[], number>;
};
type ElementStyles = {
  color: string;
  lineStyles: LineStyles$1;
  barStyles: BarStyles;
  glyph: <Datum extends object>(props: GlyphProps<Datum>) => ReactNode;
  shapeStyles: CSSProperties & LineStyles$1;
};
interface GlobalChartsContextValue {
  charts: Map<string, ChartRegistration>;
  registerChart: (id: string, data: ChartRegistration) => void;
  unregisterChart: (id: string) => void;
  getChartData: (id: string) => ChartRegistration | undefined;
  theme: CompleteChartTheme;
  /** Locale and time zone every date the charts print is rendered in. */
  formatting: ChartFormatting;
  getElementStyles: (params: GetElementStylesParams) => ElementStyles;
  /** The chart background as an opaque hex, for colors that must keep contrast against it. Optional so a hand-built context value still type-checks. */
  backgroundColor?: string;
  /** The `--a8c-charts-color-comparison` role as an opaque hex, which a stacked bar chart tones to 3:1 for its comparison total. */
  comparisonColor?: string;
  toggleSeriesVisibility: (chartId: string, seriesLabel: string) => void;
  setSeriesVisibility: (chartId: string, seriesLabel: string, visible: boolean) => void;
  setChartHiddenSeries: (chartId: string, seriesLabels: readonly string[]) => void;
  /** Applies a chart's defaults once. A no-op for a chart that has already been seeded. */
  seedChartHiddenSeries: (chartId: string, seriesLabels: readonly string[]) => void;
  /** Whether this chart's defaults have already been seeded, in this or an earlier mount. */
  hasSeededChart: (chartId: string) => boolean;
  isSeriesVisible: (chartId: string, seriesLabel: string) => boolean;
  getHiddenSeries: (chartId: string) => Set<string>;
  isColorPaletteResolved: boolean;
}
export declare const GlobalChartsContext: import("react").Context<GlobalChartsContextValue>;
interface GlobalChartsProviderProps {
  children: ReactNode;
  theme?: Partial<ChartTheme>;
  /**
   * BCP-47 language tag every date label is rendered in, e.g. `de-DE`.
   * Defaults to the viewer's browser locale.
   */
  locale?: string;
  /**
   * IANA time zone every date label is dated in, e.g. `Asia/Tokyo`.
   * Defaults to the viewer's browser time zone.
   */
  timeZone?: string;
}
export declare const GlobalChartsProvider: FC<GlobalChartsProviderProps>;
export declare const useGlobalChartsContext: () => GlobalChartsContextValue;
export declare const useChartRegistration: ({ chartId, legendItems, chartType, isDataValid, metadata }: {
  chartId: string;
  legendItems: BaseLegendItem[];
  chartType: ChartType;
  isDataValid: boolean;
  metadata?: Record<string, unknown>;
}) => void;
/**
 * Hook to get the global chart theme from GlobalChartsProvider
 *
 * @return The global chart theme
 */
export declare const useGlobalChartsTheme: () => CompleteChartTheme;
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
/**
 * Default theme configuration: the shape and spacing a consumer can override.
 *
 * For a color, set the matching `--a8c-charts-color-*` role in CSS instead; the `var()`
 * chains that deliver those live in `private/catalog-pointers.ts`.
 */
declare const defaultTheme: CompleteChartTheme;
/**
 * Returns the nearest chart scope element, or `null` when rendered outside any scope (and during SSR, before the ref is attached).
 *
 * @return {HTMLElement | null} The nearest chart scope element, or `null`.
 */
export declare const useChartScopeElement: () => HTMLElement | null;
export { type AnnotationStyles, type ArcData, AreaChartResponsive as AreaChart, type AreaChartProps, AreaChart as AreaChartUnresponsive, type AxisOptions, type BandHighlightSelection, BarChartResponsive as BarChart, type BarChartLayout, type BarChartProps, BarChart as BarChartUnresponsive, type BarLegendOptions, BarListChartResponsive as BarListChart, type BarListChartProps, BarListChart as BarListChartUnresponsive, type BaseChartProps, type BaseLegendItem, type BaseLegendProps, type BaseTooltipProps, type BucketInfo, type CalendarHeatmapOptions, type CalendarHeatmapResult, type ChartFormatting, type ChartLegendConfig, type ChartLegendOptions, type ChartTheme, type ComparisonItemLabel, type CompleteChartTheme, ConversionFunnelChartWithProvider as ConversionFunnelChart, type ConversionFunnelChartProps, type CrosshairStyle, type CurveType, type DataPoint, type DataPointDate, type DataPointPercentage, type EventHandlerParams, type FunnelStep, type FunnelTooltipContent, type FunnelTooltipRow, GeoChartResponsive as GeoChart, type GeoChartError, type GeoChartProps, GeoChartWithProvider as GeoChartUnresponsive, type GeoData, type GeoDisplayMode, type GeoRegion, type GeoResolution, GlobalChartsProvider as ThemeProvider, type GoogleDataTableColumn, type GoogleDataTableRow, type GradientConfig, type GradientStop, type GridStyles, type HeatmapCell, HeatmapChartResponsive as HeatmapChart, type HeatmapChartProps, HeatmapChart as HeatmapChartUnresponsive, type HeatmapColumn, type HeatmapColumnGroup, type HeatmapTooltipData, LeaderboardChartResponsive as LeaderboardChart, type LeaderboardChartProps, LeaderboardChart as LeaderboardChartUnresponsive, type LeaderboardEntry, type LeaderboardFigure, type LeaderboardFigureColumn, type LegendItemStyles, type LegendLabelStyles, type LegendPosition, type LegendProps, type LegendShape, type LegendShapeLabel, type LegendShapeRenderProps, type LegendShapeStyles, type LegendValueDisplay, LineChartResponsive as LineChart, type LineChartAnnotationProps, type LineChartProps, LineChart as LineChartUnresponsive, type LineStyles, type MainMetricRenderProps, type MetricValueType, type MonthCalendarHeatmapOptions, type MonthCalendarHeatmapRange, type MonthCalendarHeatmapResult, type MultipleDataPointsDate, type Optional, type OrientationType, PieChartResponsive as PieChart, type PieChartProps, type PieChartRenderTooltipParams, PieChart as PieChartUnresponsive, PieSemiCircleChartResponsive as PieSemiCircleChart, type PieSemiCircleChartProps, type PieSemiCircleChartRenderTooltipParams, PieSemiCircleChart as PieSemiCircleChartUnresponsive, type RenderLabelProps, type RenderLineGlyphProps, type RenderTooltipGlyphProps, type RenderTooltipParams, type RenderValueProps, type ScaleOptions, type SeriesChartLegendConfig, type SeriesData, type SeriesDataOptions, type SeriesEmphasisProps, type SeriesVisibilityProps, Sparkline, type SparklineDataPoint, type SparklineProps, SparklineUnresponsive, type StepLabelRenderProps, type StepRateRenderProps, type TickResolution, type TooltipBoxProps, type TooltipData, type TooltipDatum, type TooltipPlacement, type TooltipProps, type TooltipRenderProps, type TrendDirection, type TrendIndicatorProps, type XyChartTooltipProps, defaultTheme };