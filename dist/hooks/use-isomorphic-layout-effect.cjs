let react = require("react");
// src/hooks/use-isomorphic-layout-effect.ts
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? react.useLayoutEffect : react.useEffect;
exports.useIsomorphicLayoutEffect = useIsomorphicLayoutEffect;

//# sourceMappingURL=use-isomorphic-layout-effect.cjs.map