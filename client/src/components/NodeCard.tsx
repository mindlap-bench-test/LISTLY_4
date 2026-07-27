import { NODE_DEFINITIONS, type WorkflowNodeInstance } from '../nodes/nodeDefinitions';
import { validateNodeConfig } from '../nodes/validation';

interface NodeCardProps {
  node: WorkflowNodeInstance;
  selected: boolean;
  onSelect: () => void;
  onMoveStart: (event: React.MouseEvent) => void;
}

export default function NodeCard({ node, selected, onSelect, onMoveStart }: NodeCardProps) {
  const definition = NODE_DEFINITIONS[node.type];
  const { valid } = validateNodeConfig(node.type, node.config);

  return (
    <div
      className={[
        'node-card',
        `node-card--${definition.category}`,
        selected ? 'node-card--selected' : '',
        valid ? '' : 'node-card--invalid',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ left: node.position.x, top: node.position.y }}
      onMouseDown={onMoveStart}
      onClick={onSelect}
      role="button"
      tabIndex={0}
      aria-selected={selected}
    >
      <div className="node-card__label">{definition.label}</div>
      {!valid && <div className="node-card__badge">Needs configuration</div>}
    </div>
  );
}
