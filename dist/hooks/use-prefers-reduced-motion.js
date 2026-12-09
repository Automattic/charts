import { useEffect, useState } from "react";
// src/hooks/use-prefers-reduced-motion.ts
const QUERY = "(prefers-reduced-motion: no-preference)";
const getInitialState = () => !window.matchMedia(QUERY).matches;
/**
* Custom hook to determine if the user prefers reduced motion.
* @return {boolean} A boolean indicating the user's preference for reduced motion.
*/
function usePrefersReducedMotion() {
	const [prefersReducedMotion, setPrefersReducedMotion] = useState(getInitialState);
	useEffect(() => {
		const mediaQueryList = window.matchMedia(QUERY);
		const listener = (event) => {
			setPrefersReducedMotion(!event.matches);
		};
		mediaQueryList.addEventListener("change", listener);
		return () => {
			mediaQueryList.removeEventListener("change", listener);
		};
	}, []);
	return prefersReducedMotion;
}
export { usePrefersReducedMotion };

//# sourceMappingURL=use-prefers-reduced-motion.js.map