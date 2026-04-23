import { create } from "zustand";
import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
} from "reactflow";
import type { NodeKind, WorkflowEdge, WorkflowNode, WorkflowNodeData } from "./types";
import { defaultDataFor } from "./defaults";

let nodeId = 0;
const newId = (kind: NodeKind) => `${kind}_${++nodeId}_${Math.random().toString(36).slice(2, 7)}`;

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedId: string | null;

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (conn: Connection) => void;

  addNode: (kind: NodeKind, position: { x: number; y: number }) => void;
  selectNode: (id: string | null) => void;
  updateNodeData: (id: string, patch: Partial<WorkflowNodeData>) => void;
  deleteSelected: () => void;
  reset: () => void;
}

const initialNodes: WorkflowNode[] = [
  {
    id: "start_seed",
    type: "start",
    position: { x: 80, y: 220 },
    data: defaultDataFor("start"),
  },
];

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: initialNodes,
  edges: [],
  selectedId: null,

  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) as WorkflowNode[] }),
  onEdgesChange: (changes) => set({ edges: applyEdgeChanges(changes, get().edges) }),
  onConnect: (conn) =>
    set({ edges: addEdge({ ...conn, animated: true }, get().edges) }),

  addNode: (kind, position) => {
    // Constraint: only one Start node
    if (kind === "start" && get().nodes.some((n) => n.data.kind === "start")) {
      return;
    }
    const id = newId(kind);
    const node: WorkflowNode = {
      id,
      type: kind,
      position,
      data: defaultDataFor(kind) as WorkflowNodeData,
    };
    set({ nodes: [...get().nodes, node], selectedId: id });
  },

  selectNode: (id) => set({ selectedId: id }),

  updateNodeData: (id, patch) =>
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...patch } as WorkflowNodeData } : n,
      ),
    }),

  deleteSelected: () => {
    const id = get().selectedId;
    if (!id) return;
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter((e) => e.source !== id && e.target !== id),
      selectedId: null,
    });
  },

  reset: () => set({ nodes: initialNodes, edges: [], selectedId: null }),
}));