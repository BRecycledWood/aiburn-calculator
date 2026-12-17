// Tiny, safe Markdown renderer for our own content (bold, italics, lists, quotes, headings, tables pass through as text).
// It escapes HTML first, so user text can never inject markup.
function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function inline(s: string) {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/_(.+?)_/g, "<em>$1</em>");
}
export function Markdown({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  const html = blocks
    .map((b) => {
      const lines = b.split("\n");
      if (lines.every((l) => /^\s*[-*] /.test(l))) return `<ul class="tight">${lines.map((l) => `<li>${inline(l.replace(/^\s*[-*] /, ""))}</li>`).join("")}</ul>`;
      if (lines.every((l) => /^>\s?/.test(l))) return `<blockquote class="callout">${lines.map((l) => inline(l.replace(/^>\s?/, ""))).join("<br/>")}</blockquote>`;
      const h = b.match(/^(#{1,3}) (.*)$/);
      if (h && lines.length === 1) return `<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`;
      return `<p>${lines.map(inline).join("<br/>")}</p>`;
    })
    .join("");
  return <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />;
}
