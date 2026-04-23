import { Play, ListChecks, ShieldCheck, Bot, Flag, Workflow } from "lucide-react";
import type { DragEvent } from "react";
import type { NodeKind } from "./types";
import { NODE_META } from "./defaults";

const ICONS: Record<NodeKind, React.ComponentType<{ className?: string }>> = {
  start: Play,
  task: ListChecks,
  approval: ShieldCheck,
  auto: Bot,
  end: Flag,
};

const ORDER: NodeKind[] = ["start", "task", "approval", "auto", "end"];

function onDragStart(e: DragEvent<HTMLDivElement>, kind: NodeKind) {
  e.dataTransfer.setData("application/x-workflow-node", kind);
  e.dataTransfer.effectAllowed = "move";
}

export function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-4 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary text-primary-foreground">
          <Workflow className="h-4 w-4" />
        </div>
        <div>
          <div className="text-sm font-semibold">HR Workflows</div>
          <div className="text-xs text-muted-foreground">Designer · v0.1</div>
        </div>
      </div>
      <div className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        Node Library
      </div>
      <div className="flex flex-col gap-2 px-3 pb-4">
        {ORDER.map((kind) => {
          const meta = NODE_META[kind];
          const Icon = ICONS[kind];
          return (
            <div
              key={kind}
              draggable
              onDragStart={(e) => onDragStart(e, kind)}
              className="group flex cursor-grab items-center gap-3 rounded-lg border border-border bg-secondary/40 px-3 py-2.5 transition hover:border-primary/40 hover:bg-secondary active:cursor-grabbing"
            >
              <div
                className="flex h-8 w-8 items-center justify-center rounded-md"
                style={{
                  background: `hsl(var(${meta.colorVar}) / 0.15)`,
                  color: `hsl(var(${meta.colorVar}))`,
                }}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium leading-tight">{meta.label}</div>
                <div className="truncate text-[11px] text-muted-foreground">
                  {meta.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-auto border-t border-border px-4 py-3 text-[11px] text-muted-foreground">
        Drag nodes onto the canvas. Connect handles to wire steps.
      </div>
    </aside>
  );
}