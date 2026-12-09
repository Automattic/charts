import { BucketInfo, SeriesData, TickResolution } from "../types.cjs";
/**
 * How this data was classified, for consumers that render their own labels.
 *
 * @param data           - The series the chart draws, in any order, dated by `date` or `dateString`.
 * @param tickResolution - Caller-declared bucket resolution, when known.
 * @return The declared or inferred bucket, and the resolution formats key on.
 */
export declare const getBucketInfo: (data: SeriesData[], tickResolution?: TickResolution) => BucketInfo;