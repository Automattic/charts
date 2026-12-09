import { useContext } from "react";
import { ChartInstanceContext } from "./chart-instance-context.js";
// src/charts/private/chart-instance-context/use-chart-instance-context.ts
const useChartInstanceContext = () => {
	const context = useContext(ChartInstanceContext);
	if (!context) throw new Error("useChartInstanceContext must be used within a Chart component");
	return context;
};
export { useChartInstanceContext };

//# sourceMappingURL=use-chart-instance-context.js.map