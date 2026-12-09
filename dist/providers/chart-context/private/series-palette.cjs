/**
* The catalog role holding one series-palette slot.
*
* @param slot - The one-based slot number.
* @return The role name.
*/
const seriesRole = (slot) => `--a8c-charts-color-series-${slot}`;
const SERIES_SLOT_1_FALLBACK = "#3858e9";
/** The catalog pointer for every slot, in slot order. */
const SERIES_PALETTE_POINTERS = Array.from({ length: 5 }, (_, index) => index === 0 ? `var(${seriesRole(1)}, ${SERIES_SLOT_1_FALLBACK})` : `var(${seriesRole(index + 1)})`);
exports.SERIES_PALETTE_POINTERS = SERIES_PALETTE_POINTERS;
exports.SERIES_SLOT_1_FALLBACK = SERIES_SLOT_1_FALLBACK;
exports.seriesRole = seriesRole;

//# sourceMappingURL=series-palette.cjs.map