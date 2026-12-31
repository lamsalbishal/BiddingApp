import DOMPurify from "dompurify";

/** Strip anything but basic formatting from editor HTML (also protects against tampered backups). */
export function cleanHtml(html: string): string {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["p", "br", "strong", "b", "em", "i", "u", "ol", "ul", "li", "h2", "h3", "h4", "a", "span", "blockquote"],
    ALLOWED_ATTR: ["href", "style"],
    ALLOW_DATA_ATTR: false,
    ALLOWED_URI_REGEXP: /^(?:https?|mailto|tel):/i,
  });
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Turn the old one-step-per-line array into HTML. */
export function linesToHtml(lines: string[]): string {
  const items = lines.filter((t) => t.trim());
  return items.length ? `<ol>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>` : "";
}

/** Old plain-text values (blank line = new paragraph) become HTML; editor HTML passes through. */
export function toHtml(v: string): string {
  if (!v.trim() || /<\/?(p|ol|ul|li|h[1-6]|strong|em|u|a|br)\b/i.test(v)) return v;
  return v.split(/\n{2,}/).filter((x) => x.trim()).map((x) => `<p>${esc(x).replace(/\n/g, "<br>")}</p>`).join("");
}
