import { motion, AnimatePresence } from 'framer-motion';
import useAlgoStore from '../store/algoStore';
import './ThinkingPanel.css';

const THINKING_ICONS = {
  init:       '🔍',
  compare:    '⚖',
  swap:       '↔',
  sorted:     '✓',
  visit:      '◎',
  enqueue:    '→',
  backtrack:  '↩',
  divide:     '✂',
  merge:      '⊕',
  compute:    '⟳',
  base:       '⏸',
  default:    '💡',
};

export default function ThinkingPanel() {
  const isOpen           = useAlgoStore((s) => s.isThinkingPanelOpen);
  const thinkingNotes    = useAlgoStore((s) => s.thinkingNotes);
  const steps            = useAlgoStore((s) => s.steps);
  const currentStep      = useAlgoStore((s) => s.currentStep);
  const algorithm        = useAlgoStore((s) => s.algorithm);
  const currentPhase     = steps[currentStep]?.phase ?? 'default';
  const toggleThinking   = useAlgoStore((s) => s.toggleThinkingPanel);

  if (!isOpen) return null;

  return (
    <motion.div
      className="thinking-panel glass-card"
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 350, damping: 28 }}
    >
      <div className="thinking-panel__header">
        <div className="thinking-panel__title-row">
          <span className="thinking-panel__icon">🧠</span>
          <span className="thinking-panel__title">Thinking Mode</span>
          <span className="badge badge-accent">{algorithm?.pattern ?? 'Pattern'}</span>
        </div>
        <button
          id="thinking-close-btn"
          className="thinking-panel__close"
          onClick={toggleThinking}
          aria-label="Close thinking panel"
        >
          ✕
        </button>
      </div>

      <div className="thinking-panel__body">
        {/* Phase indicator */}
        <div className="thinking-panel__phase">
          <span className="thinking-panel__phase-icon">
            {THINKING_ICONS[currentPhase] ?? THINKING_ICONS.default}
          </span>
          <span className="thinking-panel__phase-label">
            Phase: <strong>{currentPhase}</strong>
          </span>
        </div>

        {/* Notes */}
        <div className="thinking-panel__notes">
          <AnimatePresence mode="popLayout">
            {thinkingNotes.length === 0 ? (
              <motion.p
                key="empty"
                className="thinking-panel__empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Step through the visualization to see reasoning here.
              </motion.p>
            ) : (
              thinkingNotes.map((note, i) => (
                <motion.div
                  key={`${currentStep}-${i}`}
                  className="thinking-panel__note"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.22 }}
                >
                  <span className="thinking-panel__note-bullet">›</span>
                  <span>{note}</span>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Algorithm context */}
        {algorithm && (
          <div className="thinking-panel__algo-context">
            <div className="thinking-panel__context-label">Why this algorithm?</div>
            <p className="thinking-panel__context-text">{algorithm.description}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
