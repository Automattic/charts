// src/utils/warn-once.ts
const warned = /* @__PURE__ */ new Set();
/**
* Warns about a host-supplied value once per process, and never in production.
*
* @param key     - Identifies the value, so a bad prop on every point warns once.
* @param message - What the host got wrong and what happens instead.
*/
const warnOnce = (key, message) => {
	if (warned.has(key) || process.env.NODE_ENV === "production") return;
	warned.add(key);
	console.warn(`[Charts] ${message}`);
};
exports.warnOnce = warnOnce;

//# sourceMappingURL=warn-once.cjs.map