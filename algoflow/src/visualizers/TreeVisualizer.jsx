import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAlgoStore from '../store/algoStore';
import './TreeVisualizer.css';

const NODE_STATE_COLORS = {
  default:  { fill: '#1C1E28', stroke: '#2A2D3E', text: '#9094A8' },
  current:  { fill: '#6C63FF', stroke: '#6C63FF', text: '#ffffff' },
  visited:  { fill: '#10B981', stroke: '#10B981', text: '#ffffff' },
  frontier: { fill: '#F59E0B', stroke: '#F59E0B', text: '#ffffff' },
};

function collectNodes(node, nodes = [], edges = []) {
  if (!node) return;
  nodes.push(node);
  if (node.left)  { edges.push({ from: node, to: node.left });  collectNodes(node.left,  nodes, edges); }
  if (node.right) { edges.push({ from: node, to: node.right }); collectNodes(node.right, nodes, edges); }
}

const NODE_R = 22;

export default function TreeVisualizer() {
  const treeState = useAlgoStore((s) => s.treeState);
  const steps     = useAlgoStore((s) => s.steps);
  const current   = useAlgoStore((s) => s.currentStep);
  const note      = steps[current]?.note ?? '';
  const stackState = useAlgoStore((s) => s.stackState);

  if (!treeState) {
    return (
      <div className="tree-viz tree-viz--empty">
        <p className="text-muted">Tree will appear here after visualization starts.</p>
      </div>
    );
  }

  const nodes = [];
  const edges = [];
  collectNodes(treeState, nodes, edges);

  return (
    <div className="tree-viz">
      <div className="tree-viz__status">
        <span className="tree-viz__note">{note}</span>
        {stackState.length > 0 && (
          <div className="tree-viz__stack">
            <span className="tree-viz__stack-label">Call Stack:</span>
            {stackState.map((v, i) => (
              <span key={i} className="tree-viz__stack-frame">{v}</span>
            ))}
          </div>
        )}
      </div>

      <svg className="tree-viz__svg" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet">
        {/* Edges */}
        {edges.map((edge, i) => (
          <motion.line
            key={`edge-${i}`}
            x1={edge.from.x} y1={edge.from.y}
            x2={edge.to.x}   y2={edge.to.y}
            stroke="var(--color-border)"
            strokeWidth={2}
            animate={{ opacity: 1 }}
            initial={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          />
        ))}

        {/* Nodes */}
        {nodes.map((node) => {
          const colors = NODE_STATE_COLORS[node.state] ?? NODE_STATE_COLORS.default;
          return (
            <g key={`node-${node.val}-${node.x}-${node.y}`}>
              <motion.circle
                cx={node.x} cy={node.y} r={NODE_R}
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={2}
                animate={{
                  fill:   colors.fill,
                  stroke: colors.stroke,
                  scale:  node.state === 'current' ? 1.15 : 1,
                  filter: node.state === 'current'
                    ? 'drop-shadow(0 0 10px rgba(108,99,255,0.8))'
                    : 'none',
                }}
                transition={{ duration: 0.3, type: 'spring', stiffness: 300, damping: 20 }}
              />
              <text
                x={node.x} y={node.y + 5}
                textAnchor="middle"
                fill={colors.text}
                fontSize="13"
                fontFamily="var(--font-mono)"
                fontWeight="600"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                {node.val}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
