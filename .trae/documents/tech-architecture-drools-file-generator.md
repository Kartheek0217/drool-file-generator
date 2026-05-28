## 1. Architecture Design

```mermaid
flowchart LR
  U["User"] --> UI["Frontend UI (HTML/CSS)"]
  UI --> ST["State (in-memory + localStorage)"]
  UI --> GEN["DRL Generator (JS)"]
  GEN --> DL["File Download (Blob + <a download>)"]
```

## 2. Technology Description
- Frontend: Plain HTML + CSS + JavaScript (no framework)
- Storage: Browser `localStorage` for autosave (optional but recommended)
- Backend: None

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | Single-page app containing header builder, rule builder, preview, and download |

## 4. Data Model (if applicable)
### 4.1 Data Model Definition

```mermaid
erDiagram
  PROJECT ||--o{ RULE : contains
  PROJECT {
    string packageName
    string fileName
    string[] imports
  }
  RULE {
    string id
    string name
    string dialect
    string whenBlock
    string thenBlock
  }
```

### 4.2 Generation Rules
- File header:
  - `package {packageName};`
  - blank line
  - `import ...` lines (one per import)
  - blank line
- Each rule:
  - `rule "{name}"`
  - `dialect "{dialect}"`
  - `when` + newline + indented `whenBlock` + newline
  - `then` + newline + indented `thenBlock` + newline
  - `end`
  - blank line between rules

## 5. Implementation Notes
- Use a single JS module to:
  - maintain state (`project` + `rules[]`)
  - render UI from state (small template functions)
  - generate DRL text from state (`generateDrl(project, rules)`)
  - handle download via `Blob` + object URL
- Keep code inputs as plain `<textarea>`; preserve whitespace exactly in output.
- Basic validations (client-side only):
  - require package name, filename, and at least one rule
  - require each rule to have a name; show warnings for empty `when/then`
