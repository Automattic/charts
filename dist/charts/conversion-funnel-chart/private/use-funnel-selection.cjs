let react = require("react");
// src/charts/conversion-funnel-chart/private/use-funnel-selection.ts
/**
* Custom hook to manage funnel step selection state
* @param hideTooltip - Function to hide tooltip when selection is cleared
* @return Object containing selection state and its setters
*/
const useFunnelSelection = (hideTooltip) => {
	const [selectedStepId, setSelectedStepId] = (0, react.useState)(null);
	return {
		selectedStepId,
		selectStep: setSelectedStepId,
		clearSelection: (0, react.useCallback)(() => {
			setSelectedStepId(null);
			hideTooltip?.();
		}, [hideTooltip]),
		getStepState: (0, react.useCallback)((stepId) => ({
			isSelected: selectedStepId === stepId,
			isBlurred: selectedStepId !== null && selectedStepId !== stepId
		}), [selectedStepId])
	};
};
exports.useFunnelSelection = useFunnelSelection;

//# sourceMappingURL=use-funnel-selection.cjs.map