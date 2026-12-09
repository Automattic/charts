import { useCallback, useState } from "react";
// src/charts/conversion-funnel-chart/private/use-funnel-selection.ts
/**
* Custom hook to manage funnel step selection state
* @param hideTooltip - Function to hide tooltip when selection is cleared
* @return Object containing selection state and its setters
*/
const useFunnelSelection = (hideTooltip) => {
	const [selectedStepId, setSelectedStepId] = useState(null);
	return {
		selectedStepId,
		selectStep: setSelectedStepId,
		clearSelection: useCallback(() => {
			setSelectedStepId(null);
			hideTooltip?.();
		}, [hideTooltip]),
		getStepState: useCallback((stepId) => ({
			isSelected: selectedStepId === stepId,
			isBlurred: selectedStepId !== null && selectedStepId !== stepId
		}), [selectedStepId])
	};
};
export { useFunnelSelection };

//# sourceMappingURL=use-funnel-selection.js.map