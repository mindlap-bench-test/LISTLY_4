export type NodeCategory = 'trigger' | 'action';

export type NodeType = 'manual_trigger' | 'slack_action';

export interface ManualTriggerConfig {
  // No configurable fields — the workflow starts when the user clicks "run".
}

export interface SlackActionConfig {
  webhookUrl: string;
  message: string;
}

export type NodeConfig = ManualTriggerConfig | SlackActionConfig;

export interface WorkflowNode {
  id: string;
  workflowId: string;
  type: NodeType;
  category: NodeCategory;
  position: { x: number; y: number };
  config: NodeConfig;
}

export interface Workflow {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  createdAt: string;
  updatedAt: string;
}

export type ExecutionStatus = 'pending' | 'running' | 'success' | 'failed';

export interface Execution {
  id: string;
  workflowId: string;
  status: ExecutionStatus;
  startedAt: string;
  finishedAt: string | null;
}
