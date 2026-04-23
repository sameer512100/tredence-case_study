import type { Node, Edge } from "reactflow";

export type NodeKind = "start" | "task" | "approval" | "auto" | "end";

export interface KeyValue {
  key: string;
  value: string;
}

export interface StartNodeData {
  kind: "start";
  title: string;
  metadata: KeyValue[];
}

export interface TaskNodeData {
  kind: "task";
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KeyValue[];
}

export interface ApprovalNodeData {
  kind: "approval";
  title: string;
  approverRole: string;
  autoApproveThreshold: number;
}

export interface AutoNodeData {
  kind: "auto";
  title: string;
  actionId: string;
  actionParams: Record<string, string>;
}

export interface EndNodeData {
  kind: "end";
  endMessage: string;
  summary: boolean;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutoNodeData
  | EndNodeData;

export type WorkflowNode = Node<WorkflowNodeData>;
export type WorkflowEdge = Edge;

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulationStep {
  nodeId: string;
  nodeKind: NodeKind;
  title: string;
  status: "ok" | "warn" | "error";
  message: string;
  timestamp: number;
}

export interface SimulationResult {
  ok: boolean;
  steps: SimulationStep[];
  errors: string[];
}