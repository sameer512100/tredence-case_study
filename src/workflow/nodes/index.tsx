import { Play, ListChecks, ShieldCheck, Bot, Flag } from "lucide-react";
import type { NodeProps } from "reactflow";
import { BaseNode } from "./BaseNode";
import type {
  ApprovalNodeData,
  AutoNodeData,
  EndNodeData,
  StartNodeData,
  TaskNodeData,
} from "../types";

export function StartNode({ data, selected }: NodeProps<StartNodeData>) {
  return (
    <BaseNode
      kind="start"
      selected={selected}
      title={data.title || "Start"}
      subtitle={data.metadata.length ? `${data.metadata.length} metadata fields` : "Entry point"}
      icon={<Play className="h-4 w-4" />}
      showTarget={false}
    />
  );
}

export function TaskNode({ data, selected }: NodeProps<TaskNodeData>) {
  return (
    <BaseNode
      kind="task"
      selected={selected}
      title={data.title || "Task"}
      subtitle={data.assignee ? `→ ${data.assignee}` : "Unassigned"}
      badge={data.dueDate || undefined}
      icon={<ListChecks className="h-4 w-4" />}
    />
  );
}

export function ApprovalNode({ data, selected }: NodeProps<ApprovalNodeData>) {
  return (
    <BaseNode
      kind="approval"
      selected={selected}
      title={data.title || "Approval"}
      subtitle={`Role: ${data.approverRole || "—"}`}
      badge={data.autoApproveThreshold > 0 ? `auto≤${data.autoApproveThreshold}` : undefined}
      icon={<ShieldCheck className="h-4 w-4" />}
    />
  );
}

export function AutoNode({ data, selected }: NodeProps<AutoNodeData>) {
  return (
    <BaseNode
      kind="auto"
      selected={selected}
      title={data.title || "Automation"}
      subtitle={data.actionId ? `action: ${data.actionId}` : "No action set"}
      icon={<Bot className="h-4 w-4" />}
    />
  );
}

export function EndNode({ data, selected }: NodeProps<EndNodeData>) {
  return (
    <BaseNode
      kind="end"
      selected={selected}
      title={data.endMessage || "End"}
      subtitle={data.summary ? "Summary enabled" : "No summary"}
      icon={<Flag className="h-4 w-4" />}
      showSource={false}
    />
  );
}

export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  auto: AutoNode,
  end: EndNode,
};