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

export interface NodeDefinition {
  type: NodeType;
  category: NodeCategory;
  label: string;
  description: string;
  defaultConfig: NodeConfig;
}

export const NODE_DEFINITIONS: Record<NodeType, NodeDefinition> = {
  manual_trigger: {
    type: 'manual_trigger',
    category: 'trigger',
    label: 'Manual Trigger',
    description: 'Starts the workflow when a user manually runs it.',
    defaultConfig: {},
  },
  slack_action: {
    type: 'slack_action',
    category: 'action',
    label: 'Slack Message',
    description: 'Sends a message to a Slack channel via an incoming webhook.',
    defaultConfig: { webhookUrl: '', message: '' },
  },
};

export const NODE_DEFINITION_LIST: NodeDefinition[] = Object.values(NODE_DEFINITIONS);

export interface WorkflowNodeInstance {
  id: string;
  type: NodeType;
  position: { x: number; y: number };
  config: NodeConfig;
}
