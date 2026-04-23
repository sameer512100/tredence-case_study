import { Handle, Position } from "reactflow";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import type { NodeKind } from "../types";
import { NODE_META } from "../defaults";

interface BaseNodeProps {
  kind: NodeKind;
  selected: boolean;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  showTarget?: boolean;
  showSource?: boolean;
  badge?: string;
}

export function BaseNode({
  kind,
  selected,
  title,
  subtitle,
  icon,
  showTarget = true,
  showSource = true,
  badge,
}: BaseNodeProps) {
  const meta = NODE_META[kind];
  return (
    <div
      className={cn(
        "min-w-[200px] rounded-xl border bg-card text-card-foreground shadow-node transition-all",
        "border-border hover:border-muted-foreground/40",
        selected && "shadow-glow border-primary",
      )}
    >
      {showTarget && <Handle type="target" position={Position.Left} />}
      <div className="flex items-center gap-3 px-3.5 py-3">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{
            background: `hsl(var(${meta.colorVar}) / 0.15)`,
            color: `hsl(var(${meta.colorVar}))`,
          }}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] font-semibold uppercase tracking-wider"
              style={{ color: `hsl(var(${meta.colorVar}))` }}
            >
              {meta.label}
            </span>
            {badge && (
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
                {badge}
              </span>
            )}
          </div>
          <div className="truncate text-sm font-medium">{title}</div>
          {subtitle && (
            <div className="truncate text-xs text-muted-foreground">{subtitle}</div>
          )}
        </div>
      </div>
      {showSource && <Handle type="source" position={Position.Right} />}
    </div>
  );
}