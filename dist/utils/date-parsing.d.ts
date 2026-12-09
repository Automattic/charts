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