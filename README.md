# HR Workflow Designer

A mini HR Workflow Designer module built for the **Tredence Full Stack Engineering Intern** case study.
An HR admin can visually create, configure, and simulate workflows such as onboarding, leave approval, or document verification.

Built with **React + TypeScript + Vite + React Flow + Zustand + Tailwind + shadcn/ui**.

## Features

- **Drag-and-drop canvas** powered by React Flow with custom-typed nodes
- **5 node types** — Start, Task, Approval, Automated Step, End — each with a tailored configuration form
- **Dynamic node forms** — Automated step parameters render dynamically based on the selected mock action
- **Mock API layer** (`src/workflow/api.ts`)
  - `fetchAutomations()` → returns the mock `/automations` catalog
  - `simulateWorkflow()` → validates the graph and returns a step-by-step execution result (`/simulate`)
- **Sandbox panel** — runs the simulation, shows validation errors (missing connections, cycles, no Start/End, missing actions) and a step-by-step timeline
- **Constraints** — only one Start node, BFS execution from Start, cycle detection (DFS coloring), disconnected-node detection
- **Bonus**: Export / Import workflow as JSON, MiniMap + zoom controls, reset

## Run

```bash
npm install
npm run dev
```

## Architecture

```
src/
  workflow/
    types.ts            # Discriminated-union node data, edges, simulation result
    defaults.ts         # Per-kind metadata + factory for default node data
    store.ts            # Zustand store: nodes, edges, selection, mutations
    api.ts              # Mock API: automations + simulator with graph validation
    Canvas.tsx          # React Flow canvas, drop handler, minimap, controls
    Sidebar.tsx         # Draggable node library
    SandboxPanel.tsx    # Validation + step-by-step execution timeline
    nodes/
      BaseNode.tsx      # Shared visual shell for every node
      index.tsx         # 5 typed node components + nodeTypes map
    forms/
      Field.tsx         # Tiny labeled form field
      KeyValueEditor.tsx# Reusable controlled key/value list editor
      NodeForm.tsx      # Polymorphic editor — switches on node.kind
  pages/Index.tsx       # App shell: sidebar | canvas | inspector | sandbox
```

### Design choices

- **Strong typing first.** `WorkflowNodeData` is a discriminated union (`kind: "start" | "task" | ...`). The form switches on `data.kind`, so adding a new node type means adding a variant + a `case` — TypeScript flags every place that needs updating.
- **Single source of truth.** All graph state lives in a Zustand store. React Flow handlers are wired through the store, keeping canvas, inspector, and sandbox in sync without prop drilling.
- **Separation of concerns.** Canvas logic only handles React Flow + drop coordinates. Node components are purely presentational. The API layer is async + pure — easily swappable for MSW or a real REST backend.
- **Reusable form primitives.** `Field`, `KeyValueEditor`, and the polymorphic `NodeForm` keep per-node forms small and consistent.
- **Graph validation in the simulator.** Cycle detection (DFS coloring), disconnected-node detection, and per-kind required-field checks run before "execution" to surface authoring mistakes.
- **Design system.** All colors, gradients, shadows are HSL tokens in `src/index.css` + `tailwind.config.ts`. Node accents (`--node-start`, `--node-task`, …) keep the theme cohesive across canvas, sidebar, inspector, and timeline.

### Assumptions

- No backend persistence or auth (per spec). Import/Export covers transfer.
- Workflows are DAGs — cycles are reported as validation errors.
- "Auto-approve threshold" is informational metadata; the simulator doesn't branch on it.
- One Start node max; multiple End nodes allowed (different terminal paths).
- `dueDate` uses native `<input type="date">` for simplicity.

## Completed vs. would-add-with-more-time

**Completed**
- All 5 node types with custom forms
- Drag-and-drop from sidebar, edge connection, selection, deletion
- Mock `/automations` + `/simulate` API
- Sandbox panel with validation + step-by-step timeline
- Export / Import JSON, MiniMap, controls, reset
- Discriminated-union typing across the graph

**With more time**
- Conditional / branching edges (approval → approved/rejected paths) with edge labels
- Per-node inline validation badges on the canvas
- Undo / redo via a command stack on top of the store
- Auto-layout (dagre) and node templates / palettes
- Replace mock layer with MSW + react-query for caching
- Unit tests (Vitest/RTL) for the simulator + form reducers, Playwright for the canvas
