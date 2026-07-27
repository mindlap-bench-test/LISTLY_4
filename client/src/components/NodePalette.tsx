import { NODE_DEFINITION_LIST, type NodeType } from '../nodes/nodeDefinitions';

export const NODE_TYPE_DATA_TRANSFER_KEY = 'application/x-workflow-node-type';

export default function NodePalette() {
  function handleDragStart(event: React.DragEvent, type: NodeType) {
    event.dataTransfer.setData(NODE_TYPE_DATA_TRANSFER_KEY, type);
    event.dataTransfer.effectAllowed = 'copy';
  }

  const triggers = NODE_DEFINITION_LIST.filter((def) => def.category === 'trigger');
  const actions = NODE_DEFINITION_LIST.filter((def) => def.category === 'action');

  return (
    <aside className="node-palette" aria-label="Node palette">
      <section>
        <h2>Triggers</h2>
        {triggers.map((def) => (
          <div
            key={def.type}
            className="palette-item palette-item--trigger"
            draggable
            onDragStart={(event) => handleDragStart(event, def.type)}
            title={def.description}
          >
            {def.label}
          </div>
        ))}
      </section>
      <section>
        <h2>Actions</h2>
        {actions.map((def) => (
          <div
            key={def.type}
            className="palette-item palette-item--action"
            draggable
            onDragStart={(event) => handleDragStart(event, def.type)}
            title={def.description}
          >
            {def.label}
          </div>
        ))}
      </section>
    </aside>
  );
}
