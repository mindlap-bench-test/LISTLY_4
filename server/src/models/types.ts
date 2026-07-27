export type WorkflowStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED';

export type NodeType = 'TRIGGER' | 'ACTION' | 'LOGIC' | 'APPROVAL';

export type ExecutionStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';

export interface Workflow {
  id: string;
  name: string;
  description: string | null;
  status: WorkflowStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Named `WorkflowNode` (not `Node`) to avoid colliding with the DOM `Node`
 * type wherever these models are shared with browser code.
 */
export interface WorkflowNode {
  id: string;
  workflowId: string;
  type: NodeType;
  name: string;
  config: Record<string, unknown>;
  position: {
    x: number;
    y: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Execution {
  id: string;
  workflowId: string;
  status: ExecutionStatus;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}
