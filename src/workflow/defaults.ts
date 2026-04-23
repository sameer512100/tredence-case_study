import type { NodeKind, WorkflowNodeData } from "./types";

export const NODE_META: Record<
  NodeKind,
  { label: string; description: string; colorVar: string }
> = {
  start: { label: "Start", description: "Workflow entry point", colorVar: "--node-start" },
  task: { label: "Task", description: "Human task step", colorVar: "--node-task" },
  approval: { label: "Approval", description: "Approver review step", colorVar: "--node-approval" },
  auto: { label: "Automated", description: "System action", colorVar: "--node-auto" },
  end: { label: "End", description: "Workflow completion", colorVar: "--node-end" },
};

export function defaultDataFor(kind: NodeKind): WorkflowNodeData {
  switch (kind) {
    case "start":
      return { kind, title: "Start", metadata: [] };
    case "task":
      return {
        kind,
        title: "New Task",
        description: "",
        assignee: "",
        dueDate: "",
        customFields: [],
      };
    case "approval":
      return { kind, title: "Approval", approverRole: "Manager", autoApproveThreshold: 0 };
    case "auto":
      return { kind, title: "Automation", actionId: "", actionParams: {} };
    case "end":
      return { kind, endMessage: "Workflow complete", summary: true };
  }
}