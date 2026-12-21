// src/charts/leaderboard-chart/private/resolve-leaderboard-entries.ts
const toShare = (value, max) => max === 0 ? 0 : value / max * 100;
const toDelta = (currentValue, previousValue) => {
	if (previousValue == null) return;
	if (previousValue === 0) return currentValue === 0 ? 0 : void 0;
	return (currentValue - previousValue) / Math.abs(previousValue) * 100;
};
/**
* Fills in the shares and deltas an entry omits, derived from its values.
*
* @param data                    - Leaderboard entries; passed shares and delta win over derived ones.
* @param options                 - Resolver options.
* @param options.includePrevious - Whether previous values count toward the shared max.
* @param options.clampNegative   - Whether a negative share draws as an empty bar instead of below zero.
* @param options.scaledCount     - Leading entries that set the shared max; later ones draw against it, up to a full bar.
* @return Entries with `currentShare` always set.
*/
function resolveLeaderboardEntries(data, { includePrevious, clampNegative = false, scaledCount = data.length }) {
	const magnitude = clampNegative ? (value) => Math.max(value, 0) : Math.abs;
	const clamp = (share) => clampNegative ? Math.max(share, 0) : share;
	const sectionOf = [];
	const maxes = [0];
	data.forEach(({ currentValue, previousValue, heading }, index) => {
		if (heading && index > 0) maxes.push(0);
		const section = maxes.length - 1;
		sectionOf.push(section);
		if (heading || index >= scaledCount) return;
		const previous = includePrevious && previousValue != null ? magnitude(previousValue) : 0;
		maxes[section] = Math.max(maxes[section], magnitude(currentValue), previous);
	});
	return data.map((entry, index) => {
		const share = (value) => {
			if (entry.heading) return 0;
			const derived = toShare(value, maxes[sectionOf[index]]);
			return index < scaledCount ? derived : Math.max(-100, Math.min(100, derived));
		};
		const passedOrDerivedPrevious = entry.previousShare ?? (entry.previousValue != null ? share(entry.previousValue) : void 0);
		const previousShare = passedOrDerivedPrevious !== void 0 ? clamp(passedOrDerivedPrevious) : void 0;
		const delta = entry.delta ?? toDelta(entry.currentValue, entry.previousValue);
		const figures = entry.figures && Object.fromEntries(Object.entries(entry.figures).map(([id, figure]) => {
			const figureDelta = figure.delta ?? toDelta(figure.value, figure.previousValue);
			return [id, {
				...figure,
				...figureDelta !== void 0 && { delta: figureDelta }
			}];
		}));
		return {
			...entry,
			currentShare: clamp(entry.currentShare ?? share(entry.currentValue)),
			...previousShare !== void 0 && { previousShare },
			...delta !== void 0 && { delta },
			...figures && { figures }
		};
	});
}
exports.resolveLeaderboardEntries = resolveLeaderboardEntries;

//# sourceMappingURL=resolve-leaderboard-entries.cjs.map