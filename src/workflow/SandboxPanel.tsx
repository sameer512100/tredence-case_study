import { useState } from "react";
import { Play, AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkflowStore } from "./store";
import { simulateWorkflow } from "./api";
import type { SimulationResult } from "./types";
import { NODE_META } from "./defaults";
import { cn } from "@/lib/utils";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function SandboxPanel({ open, onClose }: Props) {
  const { nodes, edges } = useWorkflowStore();
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    setResult(null);
    const r = await simulateWorkflow({ nodes, edges });
    setResult(r);
    setRunning(false);
  };

  if (!open) return null;

  return (
    <div className="flex w-[380px] shrink-0 flex-col border-l border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <div className="text-sm font-semibold">Sandbox</div>
          <div className="text-xs text-muted-foreground">
            Validate &amp; simulate the workflow.
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex items-center gap-2 border-b border-border px-5 py-3">
        <Button onClick={run} disabled={running} className="bg-gradient-primary text-primary-foreground">
          {running ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Play className="mr-2 h-4 w-4" />
          )}
          Run simulation
        </Button>
        <div className="ml-auto text-xs text-muted-foreground">
          {nodes.length} nodes · {edges.length} edges
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {!result && !running && (
          <div className="rounded-lg border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
            Run a simulation to see step-by-step execution and validation errors here.
          </div>
        )}
        {running && (
          <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Simulating workflow…
          </div>
        )}
        {result && (
          <div className="flex flex-col gap-4">
            <div
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm",
                result.ok
                  ? "border-node-start/40 bg-node-start/10 text-foreground"
                  : "border-destructive/40 bg-destructive/10 text-foreground",
              )}
            >
              {result.ok ? (
                <CheckCircle2 className="h-4 w-4 text-node-start" />
              ) : (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              )}
              <span className="font-medium">
                {result.ok
                  ? `Completed in ${result.steps.length} steps`
                  : `Validation failed (${result.errors.length} issues)`}
              </span>
            </div>

            {result.errors.length > 0 && (
              <div className="flex flex-col gap-1.5 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
                {result.errors.map((e, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-foreground">
                    <span className="mt-0.5 text-destructive">•</span>
                    <span>{e}</span>
                  </div>
                ))}
              </div>
            )}

            {result.steps.length > 0 && (
              <ol className="relative ml-3 flex flex-col gap-3 border-l border-border pl-5">
                {result.steps.map((s, i) => {
                  const meta = NODE_META[s.nodeKind];
                  return (
                    <li key={s.nodeId + i} className="relative">
                      <span
                        className="absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-card"
                        style={{ background: `hsl(var(${meta.colorVar}))` }}
                      />
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[10px] font-semibold uppercase tracking-wider"
                          style={{ color: `hsl(var(${meta.colorVar}))` }}
                        >
                          {meta.label}
                        </span>
                        <span className="text-[10px] text-muted-foreground">
                          step {i + 1}
                        </span>
                      </div>
                      <div className="text-sm font-medium">{s.title}</div>
                      <div className="text-xs text-muted-foreground">{s.message}</div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        )}
      </div>
    </div>
  );
}