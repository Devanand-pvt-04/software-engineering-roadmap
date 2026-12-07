// Snippets for the note editor's Insert menu and "/" commands.

export interface Snippet {
  id: string;
  label: string;
  hint: string;
  /** Text to insert; "|" marks where the cursor goes. */
  text: string;
  /** Inserted on its own line. */
  block?: boolean;
}

export const SNIPPETS: Snippet[] = [
  { id: "h2", label: "Heading", hint: "## Section", text: "## |", block: true },
  { id: "todo", label: "Checklist", hint: "- [ ] task", text: "- [ ] |", block: true },
  { id: "code", label: "Code block", hint: "```java", text: "```java\n|\n```", block: true },
  { id: "table", label: "Table", hint: "3 columns", text: "| Column | Column | Column |\n| --- | --- | --- |\n| | | |\n| | | |", block: true },
  { id: "card", label: "Flashcard", hint: "Q: / A:", text: "Q: |\nA: ", block: true },
  { id: "term", label: "Term card", hint: "term :: meaning", text: "| :: ", block: true },
  { id: "callout", label: "Callout", hint: "Note, tip, warning…", text: "> [!NOTE]\n> |", block: true },
  { id: "interview", label: "Interview callout", hint: "How to say it", text: "> [!INTERVIEW] How I'd explain it\n> |", block: true },
  { id: "math", label: "Math", hint: "$$ … $$", text: "$$\n|\n$$", block: true },
  { id: "flow", label: "Flowchart", hint: "Mermaid", text: "```mermaid\nflowchart LR\n  A[Start] --> B{Decision}\n  B -->|yes| C[Do this]\n  B -->|no| D[Do that]\n```\n|", block: true },
  { id: "seq", label: "Sequence diagram", hint: "Mermaid", text: "```mermaid\nsequenceDiagram\n  participant C as Client\n  participant S as Server\n  C->>S: Request\n  S-->>C: Response\n```\n|", block: true },
  { id: "class", label: "Class diagram", hint: "Mermaid", text: "```mermaid\nclassDiagram\n  class Animal {\n    +String name\n    +speak()\n  }\n  Animal <|-- Dog\n```\n|", block: true },
  { id: "er", label: "ER diagram", hint: "Mermaid", text: "```mermaid\nerDiagram\n  CUSTOMER ||--o{ ORDER : places\n  ORDER ||--|{ LINE_ITEM : contains\n```\n|", block: true },
  { id: "state", label: "State diagram", hint: "Mermaid", text: "```mermaid\nstateDiagram-v2\n  [*] --> Idle\n  Idle --> Running : start\n  Running --> Idle : stop\n```\n|", block: true },
  { id: "hr", label: "Divider", hint: "---", text: "\n---\n|", block: true },
];
