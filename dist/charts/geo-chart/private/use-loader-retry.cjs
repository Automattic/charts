let react = require("react");
// src/charts/geo-chart/private/use-loader-retry.ts
const LOADER_URL = "https://www.gstatic.com/charts/loader.js";
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1e3;
let pageAttempt = 0;
let handledAttempt = -1;
let retriesLeft = MAX_RETRIES;
let isStalled = false;
const listeners = /* @__PURE__ */ new Set();
const getLoaderUrl = (attempt) => attempt === 0 ? LOADER_URL : `${LOADER_URL}?retry=${attempt}`;
const subscribe = (listener) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};
const getAttempt = () => pageAttempt;
const advance = () => {
	pageAttempt++;
	listeners.forEach((listener) => listener());
};
const restartIfStalled = () => {
	if (!isStalled || document.visibilityState === "hidden") return;
	isStalled = false;
	retriesLeft = MAX_RETRIES;
	window.removeEventListener("online", restartIfStalled);
	document.removeEventListener("visibilitychange", restartIfStalled);
	advance();
};
const handleLoaderError = (attempt) => {
	if (attempt === handledAttempt) return;
	handledAttempt = attempt;
	if (retriesLeft === 0) {
		isStalled = true;
		window.addEventListener("online", restartIfStalled);
		document.addEventListener("visibilitychange", restartIfStalled);
		return;
	}
	retriesLeft--;
	setTimeout(advance, RETRY_DELAY_MS * (MAX_RETRIES - retriesLeft));
};
const watchLoaderScript = (attempt) => {
	document.querySelector(`script[src="${getLoaderUrl(attempt)}"]`)?.addEventListener("error", () => handleLoaderError(attempt));
};
/**
* Retries Google's chart loader script for every map on the page after it fails to load.
*
* @return The attempt, to remount the chart with, and the loader URL for it.
*/
function useLoaderRetry() {
	const attempt = (0, react.useSyncExternalStore)(subscribe, getAttempt, getAttempt);
	(0, react.useEffect)(() => watchLoaderScript(attempt), [attempt]);
	(0, react.useEffect)(restartIfStalled, []);
	return {
		attempt,
		loaderUrl: getLoaderUrl(attempt)
	};
}
exports.useLoaderRetry = useLoaderRetry;

//# sourceMappingURL=use-loader-retry.cjs.map