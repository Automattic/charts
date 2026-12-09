import DOMPurify from "dompurify";
// src/utils/sanitize-html.ts
/**
* External dependencies
*/
DOMPurify.addHook("afterSanitizeAttributes", (node) => {
	if (node.tagName === "A" && node.getAttribute("target") === "_blank") node.setAttribute("rel", "noopener noreferrer");
});
/**
* Sanitizes an HTML string using DOMPurify, allowing only safe formatting
* markup suitable for chart tooltip content.
*
* @param html - The HTML string to sanitize
* @return Sanitized HTML string safe for rendering
*/
function sanitizeHtml(html) {
	return DOMPurify.sanitize(html, {
		ALLOWED_TAGS: [
			"a",
			"b",
			"br",
			"div",
			"em",
			"i",
			"li",
			"ol",
			"p",
			"small",
			"span",
			"strong",
			"sub",
			"sup",
			"table",
			"tbody",
			"td",
			"th",
			"thead",
			"tr",
			"u",
			"ul"
		],
		ALLOWED_ATTR: [
			"class",
			"href",
			"target",
			"rel"
		]
	});
}
export { sanitizeHtml };

//# sourceMappingURL=sanitize-html.js.map