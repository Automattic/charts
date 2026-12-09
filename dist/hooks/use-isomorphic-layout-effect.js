import { useEffect, useLayoutEffect } from "react";
// src/hooks/use-isomorphic-layout-effect.ts
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
export { useIsomorphicLayoutEffect };

//# sourceMappingURL=use-isomorphic-layout-effect.js.map