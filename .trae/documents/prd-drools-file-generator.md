## 1. Product Overview
A lightweight browser app that helps users compose multiple Drools rules and export them as a downloadable `.drl` file.
- Solves the problem of manually assembling repetitive Drools rule boilerplate and packaging/import blocks
- Target users: Java/Drools developers, analysts, and QA who maintain or test rule files

## 2. Core Features

### 2.1 Feature Module
1. **Rule Builder**: create/edit/delete/reorder multiple rules with DRL sections (rule name, dialect, when, then)
2. **Header Builder**: set package name and imports to be placed at the top of the generated file
3. **Preview & Validation**: view the final DRL output and see basic warnings (missing rule name, empty blocks)
4. **Download**: generate a `.drl` file and download it locally

### 2.2 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| Builder | Header Builder | Inputs for `package` and `import` lines, plus filename (`.drl`) |
| Builder | Rule List | List of rules with add/remove/reorder actions and quick titles |
| Builder | Rule Editor | Edit one rule’s `rule`, `dialect`, `when`, `then` sections |
| Builder | Output Preview | Read-only preview of generated DRL text with copy action |
| Builder | Download | One-click download of the generated `.drl` file |

## 3. Core Process
User flow:
1. User enters `package` name and one or more `import` statements.
2. User adds one or more rules and fills in rule sections.
3. App generates the DRL text (headers + rules) and shows preview.
4. User downloads the `.drl` file.

```mermaid
flowchart TD
  A["Open app"] --> B["Enter package/imports"]
  B --> C["Add one or more rules"]
  C --> D["Preview generated DRL"]
  D --> E["Download .drl file"]
```

## 4. User Interface Design
### 4.1 Design Style
- Theme: dark, editor-like “workbench” feel
- Colors: deep charcoal base with a sharp accent (teal or lime) and a warm warning color
- Typography: monospace for DRL preview and code inputs, clean sans for labels and actions
- Layout: two-column desktop layout (builder on left, preview on right); collapses to stacked layout on small screens
- Controls: compact buttons, segmented tabs for `when/then`, reorder handles (up/down)

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| Builder | Header Builder | Text inputs for package/file name, multi-line imports, “Add import” shortcut |
| Builder | Rule List | Cards for each rule with rename, delete, duplicate, move up/down |
| Builder | Rule Editor | Inputs for name/dialect plus two large code areas for `when` and `then` |
| Builder | Output Preview | Read-only code panel, copy-to-clipboard, inline warnings summary |
| Builder | Download | Primary CTA button, optional “Download as” filename input |

### 4.3 Responsiveness
- Desktop-first layout with a persistent preview pane
- Mobile: stack sections; rule list collapses into an accordion; preview moves below editor
- Touch: larger hit targets for add/delete/reorder actions, no hover-only interactions
