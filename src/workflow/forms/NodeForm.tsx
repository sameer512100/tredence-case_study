import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useWorkflowStore } from "../store";
import { fetchAutomations } from "../api";
import type { AutomationAction, WorkflowNode } from "../types";
import { Field } from "./Field";
import { KeyValueEditor } from "./KeyValueEditor";
import { NODE_META } from "../defaults";

export function NodeForm() {
  const { nodes, selectedId, updateNodeData, deleteSelected } = useWorkflowStore();
  const node = nodes.find((n) => n.id === selectedId);

  if (!node) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
        <div className="text-sm font-medium">No node selected</div>
        <div className="text-xs text-muted-foreground">
          Click a node on the canvas to edit its configuration.
        </div>
      </div>
    );
  }

  const meta = NODE_META[node.data.kind];

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between border-b border-border px-5 py-4">
        <div>
          <div
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: `hsl(var(${meta.colorVar}))` }}
          >
            {meta.label} Node
          </div>
          <div className="text-sm font-semibold">Configuration</div>
          <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">{node.id}</div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
          onClick={deleteSelected}
          title="Delete node"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        <NodeFormBody node={node} updateNodeData={updateNodeData} />
      </div>
    </div>
  );
}

function NodeFormBody({
  node,
  updateNodeData,
}: {
  node: WorkflowNode;
  updateNodeData: (id: string, patch: any) => void;
}) {
  const id = node.id;
  const data = node.data;

  switch (data.kind) {
    case "start":
      return (
        <div className="flex flex-col gap-4">
          <Field label="Start title" required>
            <Input
              value={data.title}
              onChange={(e) => updateNodeData(id, { title: e.target.value })}
            />
          </Field>
          <Field label="Metadata" hint="Optional key-value context for the workflow.">
            <KeyValueEditor
              value={data.metadata}
              onChange={(metadata) => updateNodeData(id, { metadata })}
            />
          </Field>
        </div>
      );

    case "task":
      return (
        <div className="flex flex-col gap-4">
          <Field label="Title" required>
            <Input
              value={data.title}
              onChange={(e) => updateNodeData(id, { title: e.target.value })}
            />
          </Field>
          <Field label="Description">
            <Textarea
              rows={3}
              value={data.description}
              onChange={(e) => updateNodeData(id, { description: e.target.value })}
            />
          </Field>
          <Field label="Assignee">
            <Input
              value={data.assignee}
              placeholder="e.g. jane@acme.com"
              onChange={(e) => updateNodeData(id, { assignee: e.target.value })}
            />
          </Field>
          <Field label="Due date">
            <Input
              type="date"
              value={data.dueDate}
              onChange={(e) => updateNodeData(id, { dueDate: e.target.value })}
            />
          </Field>
          <Field label="Custom fields">
            <KeyValueEditor
              value={data.customFields}
              onChange={(customFields) => updateNodeData(id, { customFields })}
            />
          </Field>
        </div>
      );

    case "approval":
      return (
        <div className="flex flex-col gap-4">
          <Field label="Title" required>
            <Input
              value={data.title}
              onChange={(e) => updateNodeData(id, { title: e.target.value })}
            />
          </Field>
          <Field label="Approver role">
            <Select
              value={data.approverRole}
              onValueChange={(v) => updateNodeData(id, { approverRole: v })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {["Manager", "HRBP", "Director", "VP", "CEO"].map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field
            label="Auto-approve threshold"
            hint="Auto-approves if request value ≤ threshold. Set 0 to disable."
          >
            <Input
              type="number"
              min={0}
              value={data.autoApproveThreshold}
              onChange={(e) =>
                updateNodeData(id, {
                  autoApproveThreshold: Number(e.target.value) || 0,
                })
              }
            />
          </Field>
        </div>
      );

    case "auto":
      return <AutoForm node={node} updateNodeData={updateNodeData} />;

    case "end":
      return (
        <div className="flex flex-col gap-4">
          <Field label="End message" required>
            <Textarea
              rows={3}
              value={data.endMessage}
              onChange={(e) => updateNodeData(id, { endMessage: e.target.value })}
            />
          </Field>
          <Field label="Generate summary" hint="Emits a summary report at completion.">
            <div className="flex items-center gap-3">
              <Switch
                checked={data.summary}
                onCheckedChange={(summary) => updateNodeData(id, { summary })}
              />
              <span className="text-xs text-muted-foreground">
                {data.summary ? "Enabled" : "Disabled"}
              </span>
            </div>
          </Field>
        </div>
      );
  }
}

function AutoForm({
  node,
  updateNodeData,
}: {
  node: WorkflowNode;
  updateNodeData: (id: string, patch: any) => void;
}) {
  const data = node.data as Extract<WorkflowNode["data"], { kind: "auto" }>;
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchAutomations()
      .then(setActions)
      .finally(() => setLoading(false));
  }, []);

  const selected = actions.find((a) => a.id === data.actionId);

  return (
    <div className="flex flex-col gap-4">
      <Field label="Title" required>
        <Input
          value={data.title}
          onChange={(e) => updateNodeData(node.id, { title: e.target.value })}
        />
      </Field>
      <Field label="Action" hint={loading ? "Loading actions..." : "From mock /automations API"}>
        <Select
          value={data.actionId || undefined}
          onValueChange={(v) =>
            updateNodeData(node.id, { actionId: v, actionParams: {} })
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="Choose an automation" />
          </SelectTrigger>
          <SelectContent>
            {actions.map((a) => (
              <SelectItem key={a.id} value={a.id}>
                {a.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>
      {selected && (
        <div className="flex flex-col gap-3 rounded-lg border border-border bg-secondary/40 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            Action parameters
          </div>
          {selected.params.map((p) => (
            <Field key={p} label={p}>
              <Input
                value={data.actionParams[p] ?? ""}
                onChange={(e) =>
                  updateNodeData(node.id, {
                    actionParams: { ...data.actionParams, [p]: e.target.value },
                  })
                }
              />
            </Field>
          ))}
        </div>
      )}
    </div>
  );
}