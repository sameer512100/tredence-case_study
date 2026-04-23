import type { AutomationAction, SimulationResult, WorkflowEdge, WorkflowNode } from "./types";

const AUTOMATIONS: AutomationAction[] = [
  { id: "send_email", label: "Send Email", params: ["to", "subject", "body"] },
  { id: "generate_doc", label: "Generate Document", params: ["template", "recipient"] },
  { id: "create_ticket", label: "Create Ticket", params: ["system", "priority", "summary"] },
  { id: "post_slack", label: "Post to Slack", params: ["channel", "message"] },
  { id: "provision_account", label: "Provision Account", params: ["service", "role"] },
];

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function fetchAutomations(): Promise<AutomationAction[]> {
  await delay(250);
  return AUTOMATIONS;
}

export interface SimulatePayload {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

function detectCycle(nodes: WorkflowNode[], edges: WorkflowEdge[]): boolean {
  const adj = new Map<string, string[]>();
  nodes.forEach((n) => adj.set(n.id, []));
  edges.forEach((e) => adj.get(e.source)?.push(e.target));
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = new Map<string, number>();
  nodes.forEach((n) => color.set(n.id, WHITE));
  const dfs = (u: string): boolean => {
    color.set(u, GRAY);
    for (const v of adj.get(u) ?? []) {
      const c = color.get(v);
      if (c === GRAY) return true;
      if (c === WHITE && dfs(v)) return true;
    }
    color.set(u, BLACK);
    return false;
  };
  for (const n of nodes) if (color.get(n.id) === WHITE && dfs(n.id)) return true;
  return false;
}

export async function simulateWorkflow(payload: SimulatePayload): Promise<SimulationResult> {
  await delay(400);
  const { nodes, edges } = payload;
  const errors: string[] = [];

  const starts = nodes.filter((n) => n.data.kind === "start");
  const ends = nodes.filter((n) => n.data.kind === "end");
  if (starts.length === 0) errors.push("Workflow has no Start node.");
  if (starts.length > 1) errors.push("Only one Start node is allowed.");
  if (ends.length === 0) errors.push("Workflow has no End node.");

  const indeg = new Map<string, number>();
  const outAdj = new Map<string, string[]>();
  nodes.forEach((n) => {
    indeg.set(n.id, 0);
    outAdj.set(n.id, []);
  });
  edges.forEach((e) => {
    indeg.set(e.target, (indeg.get(e.target) ?? 0) + 1);
    outAdj.get(e.source)?.push(e.target);
  });

  nodes.forEach((n) => {
    if (n.data.kind !== "start" && (indeg.get(n.id) ?? 0) === 0) {
      errors.push(`Node "${getTitle(n)}" is disconnected (no incoming edge).`);
    }
    if (n.data.kind !== "end" && (outAdj.get(n.id)?.length ?? 0) === 0) {
      errors.push(`Node "${getTitle(n)}" has no outgoing edge.`);
    }
    if (n.data.kind === "auto" && !n.data.actionId) {
      errors.push(`Automated node "${getTitle(n)}" has no action selected.`);
    }
    if (n.data.kind === "task" && !n.data.title.trim()) {
      errors.push(`A Task node is missing its title.`);
    }
  });

  if (detectCycle(nodes, edges)) errors.push("Workflow contains a cycle.");

  if (errors.length || starts.length !== 1) {
    return { ok: false, steps: [], errors };
  }

  // BFS execution from start
  const steps: SimulationResult["steps"] = [];
  const visited = new Set<string>();
  const queue: string[] = [starts[0].id];
  let t = Date.now();
  while (queue.length) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    const node = nodes.find((n) => n.id === id);
    if (!node) continue;
    steps.push({
      nodeId: id,
      nodeKind: node.data.kind,
      title: getTitle(node),
      status: "ok",
      message: describeExec(node),
      timestamp: t,
    });
    t += 600;
    for (const next of outAdj.get(id) ?? []) queue.push(next);
  }

  return { ok: true, steps, errors: [] };
}

function getTitle(n: WorkflowNode): string {
  const d = n.data;
  if (d.kind === "end") return "End";
  return d.title || "(untitled)";
}

function describeExec(n: WorkflowNode): string {
  const d = n.data;
  switch (d.kind) {
    case "start":
      return `Workflow started${d.metadata.length ? ` with ${d.metadata.length} metadata entries` : ""}.`;
    case "task":
      return `Assigned to ${d.assignee || "unassigned"}${d.dueDate ? ` · due ${d.dueDate}` : ""}.`;
    case "approval":
      return `Routed to ${d.approverRole}${d.autoApproveThreshold > 0 ? ` (auto-approve ≤ ${d.autoApproveThreshold})` : ""}.`;
    case "auto":
      return `Executed action "${d.actionId || "n/a"}" with ${Object.keys(d.actionParams).length} params.`;
    case "end":
      return d.endMessage + (d.summary ? " · summary generated" : "");
  }
}