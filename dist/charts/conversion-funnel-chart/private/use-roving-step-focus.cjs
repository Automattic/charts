let react = require("react");
// src/charts/conversion-funnel-chart/private/use-roving-step-focus.ts
const getTargetIndex = (key, index, count, isRtl) => {
	const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
	const previousKey = isRtl ? "ArrowRight" : "ArrowLeft";
	switch (key) {
		case nextKey: return Math.min(index + 1, count - 1);
		case previousKey: return Math.max(index - 1, 0);
		case "Home": return 0;
		case "End": return count - 1;
		default: return;
	}
};
/**
* Roving tabindex for the funnel steps: one Tab stop, and arrow keys, Home and End move focus between steps.
*
* @param stepIds        - Step ids in visual order.
* @param selectedStepId - The selected step, which holds the Tab stop until any step has taken focus.
* @return Tab index, element registration, focus and key handlers for each step.
*/
const useRovingStepFocus = (stepIds, selectedStepId) => {
	const [focusedStepId, setFocusedStepId] = (0, react.useState)(null);
	const stepElements = (0, react.useRef)(/* @__PURE__ */ new Map());
	const tabStopId = [focusedStepId, selectedStepId].find((id) => id !== null && stepIds.includes(id)) ?? stepIds[0];
	return {
		getTabIndex: (0, react.useCallback)((stepId) => stepId === tabStopId ? 0 : -1, [tabStopId]),
		setStepElement: (0, react.useCallback)((stepId, element) => {
			if (element) stepElements.current.set(stepId, element);
			else stepElements.current.delete(stepId);
		}, []),
		handleStepFocus: (0, react.useCallback)((stepId) => {
			setFocusedStepId(stepId);
		}, []),
		handleNavigationKey: (0, react.useCallback)((stepId, event) => {
			if (event.altKey || event.ctrlKey || event.metaKey) return false;
			const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
			const targetIndex = getTargetIndex(event.key, stepIds.indexOf(stepId), stepIds.length, isRtl);
			if (targetIndex === void 0) return false;
			event.preventDefault();
			stepElements.current.get(stepIds[targetIndex])?.focus();
			return true;
		}, [stepIds])
	};
};
exports.useRovingStepFocus = useRovingStepFocus;

//# sourceMappingURL=use-roving-step-focus.cjs.map