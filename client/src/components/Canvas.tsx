import { useCallback, useRef, useState } from 'react';
import NodePalette, { NODE_TYPE_DATA_TRANSFER_KEY } from './NodePalette';
import NodeCard from './NodeCard';
import NodeConfigPanel from './NodeConfigPanel';
import { NODE_DEFINITIONS, type NodeType, type WorkflowNodeInstance } from '../nodes/nodeDefinitions';

function createNode(type: NodeType, position: { x: number; y: number }): WorkflowNodeInstance {
  return {
    id: crypto.randomUUID(),
    type,
    position,
    config: { ...NODE_DEFINITIONS[type].defaultConfig },
  };
}

export default function Canvas() {
  const [nodes, setNodes] = useState<WorkflowNodeInstance[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ nodeId: string; offsetX: number; offsetY: number } | null>(null);

  const handleDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
  }, []);

  const handleDrop = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    const type = event.dataTransfer.getData(NODE_TYPE_DATA_TRANSFER_KEY) as NodeType;
    if (!type || !NODE_DEFINITIONS[type]) return;

    const bounds = canvasRef.current?.getBoundingClientRect();
    const position = {
      x: event.clientX - (bounds?.left ?? 0),
      y: event.clientY - (bounds?.top ?? 0),
    };

    const node = createNode(type, position);
    setNodes((prev) => [...prev, node]);
    setSelectedNodeId(node.id);
  }, []);

  const handleNodeConfigChange = useCallback((nodeId: string, config: WorkflowNodeInstance['config']) => {
    setNodes((prev) => prev.map((node) => (node.id === nodeId ? { ...node, config } : node)));
  }, []);

  const handleNodeMouseDown = useCallback((node: WorkflowNodeInstance, event: React.MouseEvent) => {
    const bounds = canvasRef.current?.getBoundingClientRect();
    dragState.current = {
      nodeId: node.id,
      offsetX: event.clientX - (bounds?.left ?? 0) - node.position.x,
      offsetY: event.clientY - (bounds?.top ?? 0) - node.position.y,
    };

    function handleMouseMove(moveEvent: MouseEvent) {
      if (!dragState.current) return;
      const currentBounds = canvasRef.current?.getBoundingClientRect();
      const nextPosition = {
        x: moveEvent.clientX - (currentBounds?.left ?? 0) - dragState.current.offsetX,
        y: moveEvent.clientY - (currentBounds?.top ?? 0) - dragState.current.offsetY,
      };
      setNodes((prev) =>
        prev.map((n) => (n.id === dragState.current?.nodeId ? { ...n, position: nextPosition } : n))
      );
    }

    function handleMouseUp() {
      dragState.current = null;
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    }

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, []);

  const selectedNode = nodes.find((node) => node.id === selectedNodeId) ?? null;

  return (
    <div className="builder">
      <NodePalette />
      <div className="canvas" ref={canvasRef} onDragOver={handleDragOver} onDrop={handleDrop}>
        {nodes.length === 0 && <p className="canvas__hint">Drag a trigger or action node here to get started.</p>}
        {nodes.map((node) => (
          <NodeCard
            key={node.id}
            node={node}
            selected={node.id === selectedNodeId}
            onSelect={() => setSelectedNodeId(node.id)}
            onMoveStart={(event) => handleNodeMouseDown(node, event)}
          />
        ))}
      </div>
      {selectedNode && (
        <NodeConfigPanel
          node={selectedNode}
          onChange={(config) => handleNodeConfigChange(selectedNode.id, config)}
          onClose={() => setSelectedNodeId(null)}
        />
      )}
    </div>
  );
}
