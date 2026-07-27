import { NODE_DEFINITIONS, type SlackActionConfig, type WorkflowNodeInstance } from '../nodes/nodeDefinitions';
import { validateSlackActionConfig } from '../nodes/validation';

interface NodeConfigPanelProps {
  node: WorkflowNodeInstance;
  onChange: (config: WorkflowNodeInstance['config']) => void;
  onClose: () => void;
}

export default function NodeConfigPanel({ node, onChange, onClose }: NodeConfigPanelProps) {
  const definition = NODE_DEFINITIONS[node.type];

  if (node.type === 'manual_trigger') {
    return (
      <aside className="node-config-panel" aria-label="Node configuration">
        <header>
          <h2>{definition.label}</h2>
          <button type="button" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <p>No configuration needed — this trigger starts the workflow when a user runs it manually.</p>
      </aside>
    );
  }

  const config = node.config as SlackActionConfig;
  const { errors } = validateSlackActionConfig(config);

  function updateField(field: keyof SlackActionConfig, value: string) {
    onChange({ ...config, [field]: value });
  }

  return (
    <aside className="node-config-panel" aria-label="Node configuration">
      <header>
        <h2>{definition.label}</h2>
        <button type="button" onClick={onClose} aria-label="Close">
          ×
        </button>
      </header>
      <label className="field">
        <span>Slack Webhook URL</span>
        <input
          type="text"
          value={config.webhookUrl}
          placeholder="https://hooks.slack.com/services/..."
          onChange={(event) => updateField('webhookUrl', event.target.value)}
          aria-invalid={Boolean(errors.webhookUrl)}
        />
        {errors.webhookUrl && <span className="field__error">{errors.webhookUrl}</span>}
      </label>
      <label className="field">
        <span>Message</span>
        <textarea
          value={config.message}
          placeholder="Message to post to the channel"
          onChange={(event) => updateField('message', event.target.value)}
          aria-invalid={Boolean(errors.message)}
        />
        {errors.message && <span className="field__error">{errors.message}</span>}
      </label>
    </aside>
  );
}
