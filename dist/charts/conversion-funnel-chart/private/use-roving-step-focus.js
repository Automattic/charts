import { useCallback, useRef, useState } from "react";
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
	const [focusedStepId, setFocusedStepId] = useState(null);
	const stepElements = useRef(/* @__PURE__ */ new Map());
	const tabStopId = [focusedStepId, selectedStepId].find((id) => id !== null && stepIds.includes(id)) ?? stepIds[0];
	return {
		getTabIndex: useCallback((stepId) => stepId === tabStopId ? 0 : -1, [tabStopId]),
		setStepElement: useCallback((stepId, element) => {
			if (element) stepElements.current.set(stepId, element);
			else stepElements.current.delete(stepId);
		}, []),
		handleStepFocus: useCallback((stepId) => {
			setFocusedStepId(stepId);
		}, []),
		handleNavigationKey: useCallback((stepId, event) => {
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
export { useRovingStepFocus };

//# sourceMappingURL=use-roving-step-focus.js.map