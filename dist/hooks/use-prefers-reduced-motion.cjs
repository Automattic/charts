let react = require("react");
// src/hooks/use-prefers-reduced-motion.ts
const QUERY = "(prefers-reduced-motion: no-preference)";
const getInitialState = () => !window.matchMedia(QUERY).matches;
/**
* Custom hook to determine if the user prefers reduced motion.
* @return {boolean} A boolean indicating the user's preference for reduced motion.
*/
function usePrefersReducedMotion() {
	const [prefersReducedMotion, setPrefersReducedMotion] = (0, react.useState)(getInitialState);
	(0, react.useEffect)(() => {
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
exports.usePrefersReducedMotion = usePrefersReducedMotion;

//# sourceMappingURL=use-prefers-reduced-motion.cjs.map