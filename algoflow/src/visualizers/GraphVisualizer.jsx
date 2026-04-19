import { motion } from 'framer-motion';
import useAlgoStore from '../store/algoStore';
import './GraphVisualizer.css';

const NODE_R = 20;

const NODE_STATE_COLORS = {
  default:  { fill: '#1C1E28', stroke: '#2A2D3E', label: '#9094A8' },
  current:  { fill: '#6C63FF', stroke: '#8B84FF', label: '#fff' },
  visited:  { fill: '#10B981', stroke: '#10B981', label: '#fff' },
  frontier: { fill: '#F59E0B', stroke: '#F59E0B', label: '#fff' },
};

export default function GraphVisualizer() {
  const graphState = useAlgoStore((s) => s.graphState);
  const steps      = useAlgoStore((s) => s.steps);
  const current    = useAlgoStore((s) => s.currentStep);
  const note       = steps[current]?.note ?? '';

  if (!graphState) {
    return (
      <div className="graph-viz graph-viz--empty">
        <p className="text-muted">Graph will appear here when visualization starts.</p>
      </div>
    );
  }

  const { nodes, edges } = graphState;

  // Build node position map for edge drawing
  const nodeMap = {};
  nodes.forEach((n) => { nodeMap[n.id] = n; });

  return (
    <div className="graph-viz">
      <div className="graph-viz__status">
        <span className="graph-viz__note">{note}</span>
        <div className="graph-viz__legend">
          {['current','visited','frontier'].map((state) => (
            <span key={state} className="graph-viz__legend-item">
              <span className="graph-viz__legend-dot"
                style={{ background: NODE_STATE_COLORS[state].fill,
                         border: `1px solid ${NODE_STATE_COLORS[state].stroke}` }} />
              {state.charAt(0).toUpperCase() + state.slice(1)}
            </span>
          ))}
        </div>
      </div>

      <svg className="graph-viz__svg" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid meet">
        {/* Edges */}
        {edges.map(([a, b], i) => {
          const an = nodeMap[a];
          const bn = nodeMap[b];
          if (!an || !bn) return null;
          return (
            <motion.line
              key={`edge-${i}`}
              x1={an.x} y1={an.y} x2={bn.x} y2={bn.y}
              stroke="var(--color-border)"
              strokeWidth={2}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: i * 0.03 }}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const colors = NODE_STATE_COLORS[node.state] ?? NODE_STATE_COLORS.default;
          return (
            <g key={`node-${node.id}`}>
              <motion.circle
                cx={node.x} cy={node.y} r={NODE_R}
                fill={colors.fill}
                stroke={colors.stroke}
                strokeWidth={2.5}
                animate={{
                  fill:   colors.fill,
                  stroke: colors.stroke,
                  scale:  node.state === 'current' ? 1.2 : 1,
                  filter: node.state === 'current'
                    ? 'drop-shadow(0 0 10px rgba(108,99,255,0.9))'
                    : node.state === 'visited'
                    ? 'drop-shadow(0 0 6px rgba(16,185,129,0.5))'
                    : 'none',
                }}
                transition={{ duration: 0.3, type: 'spring', stiffness: 280, damping: 18 }}
              />
              <text
                x={node.x} y={node.y + 5}
                textAnchor="middle"
                fill={colors.label}
                fontSize="13"
                fontWeight="600"
                fontFamily="var(--font-mono)"
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                {node.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
