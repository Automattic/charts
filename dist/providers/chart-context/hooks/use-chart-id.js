import { useId } from "react";
// src/providers/chart-context/hooks/use-chart-id.ts
const useChartId = (providedId) => {
	const generatedId = useId();
	return providedId || generatedId;
};
export { useChartId };

//# sourceMappingURL=use-chart-id.js.map