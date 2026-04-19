import { useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAlgoStore from '../store/algoStore';
import './ArrayVisualizer.css';

const STATE_COLORS = {
  default:   'var(--color-state-default)',
  comparing: 'var(--color-state-comparing)',
  swapping:  'var(--color-state-swapping)',
  sorted:    'var(--color-state-sorted)',
  pivot:     'var(--color-state-pivot)',
  active:    'var(--color-state-active)',
  found:     'var(--color-state-sorted)',
  visited:   'var(--color-state-visited)',
};

const STATE_LABELS = {
  comparing: 'Comparing',
  swapping:  'Swapping',
  sorted:    'Sorted',
  pivot:     'Pivot',
  active:    'Active',
  found:     'Found',
};

export default function ArrayVisualizer() {
  const arrayState       = useAlgoStore((s) => s.arrayState);
  const highlightedIndices = useAlgoStore((s) => s.highlightedIndices);
  const variables        = useAlgoStore((s) => s.variables);
  const currentStep      = useAlgoStore((s) => s.currentStep);
  const totalSteps       = useAlgoStore((s) => s.totalSteps);
  const steps            = useAlgoStore((s) => s.steps);

  const maxVal = useMemo(() => Math.max(...arrayState, 1), [arrayState]);
  const note   = steps[currentStep]?.note ?? '';

  // Active highlight states in this frame
  const activeStates = useMemo(() => {
    const unique = new Set(Object.values(highlightedIndices));
    return [...unique].filter(Boolean);
  }, [highlightedIndices]);

  return (
    <div className="array-viz">
      {/* Status bar */}
      <div className="array-viz__status">
        <span className="array-viz__note">{note}</span>
        <div className="array-viz__legend">
          {activeStates.map((state) => (
            STATE_LABELS[state] && (
              <span key={state} className="array-viz__legend-item">
                <span className="array-viz__legend-dot" style={{ background: STATE_COLORS[state] }} />
                {STATE_LABELS[state]}
              </span>
            )
          ))}
        </div>
      </div>

      {/* Bars */}
      <div className="array-viz__bars" aria-label="Array visualization">
        <AnimatePresence mode="sync">
          {arrayState.map((value, index) => {
            const state  = highlightedIndices[index] ?? 'default';
            const color  = STATE_COLORS[state] ?? STATE_COLORS.default;
            const height = Math.max((value / maxVal) * 100, 4);

            return (
              <motion.div
                key={index}
                className="array-viz__bar-wrapper"
                layout
                layoutId={`bar-${index}`}
              >
                <div className="array-viz__bar-label">{value}</div>
                <motion.div
                  className="array-viz__bar"
                  style={{ backgroundColor: color }}
                  animate={{
                    height: `${height}%`,
                    backgroundColor: color,
                    boxShadow: state !== 'default'
                      ? `0 0 16px ${color}60, 0 0 4px ${color}`
                      : 'none',
                    scaleX: state === 'swapping' ? 1.08 : 1,
                  }}
                  transition={{
                    height:          { duration: 0.3, ease: 'easeInOut' },
                    backgroundColor: { duration: 0.25 },
                    boxShadow:       { duration: 0.25 },
                    scaleX:          { type: 'spring', stiffness: 400, damping: 20 },
                  }}
                  role="img"
                  aria-label={`Index ${index}, value ${value}, state ${state}`}
                />
                <div className="array-viz__bar-index">{index}</div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Variable inspector */}
      {Object.keys(variables).length > 0 && (
        <motion.div
          className="array-viz__vars"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {Object.entries(variables).map(([key, val]) => (
            <div key={key} className="array-viz__var">
              <span className="array-viz__var-key">{key}</span>
              <span className="array-viz__var-eq">=</span>
              <span className="array-viz__var-val">{JSON.stringify(val)}</span>
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
