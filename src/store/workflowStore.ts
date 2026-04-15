import { create } from 'zustand';
import { temporal } from 'zundo';
import {
  Connection,
  Edge,
  EdgeChange,
  Node,
  NodeChange,
  addEdge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  applyNodeChanges,
  applyEdgeChanges,
  getOutgoers,
} from '@xyflow/react';

export type WorkflowState = {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  addNode: (node: Node) => void;
  updateNodeData: (nodeId: string, data: any) => void;
};

// DAG Check Helper
const isCycle = (connection: Connection, edges: Edge[], nodes: Node[]) => {
  const target = nodes.find((n) => n.id === connection.target);
  if (!target) return false;

  const hasCycle = (node: Node, visited = new Set<string>()) => {
    if (visited.has(node.id)) return false;
    visited.add(node.id);

    const outgoers = getOutgoers(node, nodes, edges);
    for (const outgoer of outgoers) {
      if (outgoer.id === connection.source) return true;
      if (hasCycle(outgoer, visited)) return true;
    }
    return false;
  };

  return hasCycle(target);
};

export const useWorkflowStore = create<WorkflowState>()(
  temporal((set, get) => ({
    nodes: [],
    edges: [],
    onNodesChange: (changes: NodeChange[]) => {
      set({
        nodes: applyNodeChanges(changes, get().nodes),
      });
    },
    onEdgesChange: (changes: EdgeChange[]) => {
      set({
        edges: applyEdgeChanges(changes, get().edges),
      });
    },
    onConnect: (connection: Connection) => {
      // DAG validation: Ensure no cycles exist!
      if (isCycle(connection, get().edges, get().nodes)) {
        alert("Action blocked: Circular loops are not allowed (DAG Validation).");
        return;
      }
      set({
        edges: addEdge({ ...connection, animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } } as Edge, get().edges),
      });
    },
    addNode: (node: Node) => {
      set({
        nodes: [...get().nodes, node],
      });
    },
    updateNodeData: (nodeId: string, data: any) => {
      set({
        nodes: get().nodes.map((node) => {
          if (node.id === nodeId) {
            return { ...node, data: { ...node.data, ...data } };
          }
          return node;
        }),
      });
    },
  }))
);
