let react = require("react");
const require_chart_scope_class = require("../../styles/chart-scope-class.cjs");
const require_global_charts_provider = require("../chart-context/global-charts-provider.cjs");
// src/providers/chart-scope/use-standalone-scope-class.ts
/**
* Returns the catalog class when there is no `GlobalChartsProvider` above this component, and `undefined` when there is.
*
* Standalone components need the catalog to resolve at all, but inside a provider the tokens already inherit — re-declaring them there would shadow a consumer override set anywhere in the tree.
*
* @return The scope class name, or undefined when a provider is present.
*/
const useStandaloneScopeClass = () => (0, react.useContext)(require_global_charts_provider.GlobalChartsContext) ? void 0 : require_chart_scope_class.CHART_SCOPE_CLASS;
exports.useStandaloneScopeClass = useStandaloneScopeClass;

//# sourceMappingURL=use-standalone-scope-class.cjs.map