import { useContext } from "react";
import { GlobalChartsContext } from "../global-charts-provider.js";
// src/providers/chart-context/hooks/use-global-charts-context.ts
const useGlobalChartsContext = () => {
	const context = useContext(GlobalChartsContext);
	if (!context) throw new Error("useGlobalChartsContext must be used within a GlobalChartsProvider");
	return context;
};
export { useGlobalChartsContext };

//# sourceMappingURL=use-global-charts-context.js.map