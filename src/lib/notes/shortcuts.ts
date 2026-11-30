// Formatting actions and their keyboard shortcuts, shared by the editor, the toolbar, the Insert menu and the guide.
// Keys use CodeMirror's notation: "Mod" is Ctrl on Windows/Linux and ⌘ on Mac.

export type FormatId =
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "highlight"
  | "code"
  | "link"
  | "wiki"
  | "math"
  | "h1"
  | "h2"
  | "h3"
  | "paragraph"
  | "bullet"
  | "numbered"
  | "task"
  | "quote"
  | "codeblock"
  | "card";

export interface Format {
  id: FormatId;
  label: string;
  key: string;
  /** What it writes, shown in menus. */
  syntax: string;
}

export const FORMATS: Format[] = [
  { id: "bold", label: "Bold", key: "Mod-b", syntax: "**text**" },
  { id: "italic", label: "Italic", key: "Mod-i", syntax: "_text_" },
  { id: "underline", label: "Underline", key: "Mod-u", syntax: "++text++" },
  { id: "strike", label: "Strikethrough", key: "Mod-Shift-x", syntax: "~~text~~" },
  { id: "highlight", label: "Highlight", key: "Mod-Shift-h", syntax: "==text==" },
  { id: "code", label: "Inline code", key: "Mod-e", syntax: "`code`" },
  { id: "link", label: "Link", key: "Mod-k", syntax: "[text](url)" },
  { id: "wiki", label: "Link to a note", key: "Mod-Shift-k", syntax: "[[ ]]" },
  { id: "math", label: "Inline math", key: "Mod-Shift-m", syntax: "$ … $" },
  { id: "h1", label: "Heading 1", key: "Mod-Alt-1", syntax: "#" },
  { id: "h2", label: "Heading 2", key: "Mod-Alt-2", syntax: "##" },
  { id: "h3", label: "Heading 3", key: "Mod-Alt-3", syntax: "###" },
  { id: "paragraph", label: "Normal text", key: "Mod-Alt-0", syntax: "" },
  { id: "bullet", label: "Bullet list", key: "Mod-Shift-8", syntax: "-" },
  { id: "numbered", label: "Numbered list", key: "Mod-Shift-7", syntax: "1." },
  { id: "task", label: "Checklist", key: "Mod-Shift-9", syntax: "- [ ]" },
  { id: "quote", label: "Quote", key: "Mod-Shift-.", syntax: ">" },
  { id: "codeblock", label: "Code block", key: "Mod-Alt-c", syntax: "```" },
  { id: "card", label: "Flashcard", key: "Mod-Alt-f", syntax: "Q: / A:" },
];

export const FORMAT = Object.fromEntries(FORMATS.map((f) => [f.id, f])) as Record<FormatId, Format>;

export const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** "Mod-Shift-8" → "Ctrl+Shift+8" or "⌘⇧8". */
export function keyLabel(key: string, mac = false): string {
  const parts = key.split("-").map((p) => (p === "" ? "-" : p));
  const names: Record<string, [string, string]> = { Mod: ["Ctrl", "⌘"], Shift: ["Shift", "⇧"], Alt: ["Alt", "⌥"] };
  const out = parts.map((p) => names[p]?.[mac ? 1 : 0] ?? p.toUpperCase());
  return mac ? out.join("") : out.join("+");
}

/** A tooltip such as "Bold (Ctrl+B)". */
export const withKey = (id: FormatId, mac = false) => `${FORMAT[id].label} (${keyLabel(FORMAT[id].key, mac)})`;
