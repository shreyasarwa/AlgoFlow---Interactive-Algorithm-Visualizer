import { motion, AnimatePresence } from 'framer-motion';
import useAlgoStore from '../store/algoStore';
import './CodePanel.css';

const KEYWORD_REGEX = /\b(def|return|for|while|if|elif|else|in|range|not|and|or|None|True|False|import|class|pass|break|continue|len|append)\b/g;
const STRING_REGEX  = /(["'`])(?:(?=(\\?))\2.)*?\1/g;
const COMMENT_REGEX = /#.*/g;
const NUMBER_REGEX  = /\b\d+\b/g;

function highlightCode(line) {
  // Simple tokenizer – returns an array of {text, type} spans
  const spans = [];
  let remaining = line;

  // We'll do a simple substitution-based approach for display
  // Replace comments
  const commentMatch = remaining.match(COMMENT_REGEX);
  if (commentMatch) {
    const idx = remaining.indexOf(commentMatch[0]);
    if (idx > 0) {
      spans.push(...highlightCode(remaining.slice(0, idx)));
    }
    spans.push({ text: remaining.slice(idx), type: 'comment' });
    return spans;
  }

  // Tokenize word by word
  const tokens = remaining.split(/(\s+|[(),:=\[\]{}+\-*/<>!]+)/);
  for (const tok of tokens) {
    if (!tok) continue;
    if (/^\s+$/.test(tok)) {
      spans.push({ text: tok, type: 'space' });
    } else if (KEYWORD_REGEX.test(tok)) {
      spans.push({ text: tok, type: 'keyword' });
      KEYWORD_REGEX.lastIndex = 0;
    } else if (/^\d+$/.test(tok)) {
      spans.push({ text: tok, type: 'number' });
    } else if (/^[(),:=\[\]{}+\-*/<>!]+$/.test(tok)) {
      spans.push({ text: tok, type: 'operator' });
    } else {
      spans.push({ text: tok, type: 'identifier' });
    }
  }
  return spans;
}

export default function CodePanel() {
  const isOpen          = useAlgoStore((s) => s.isCodePanelOpen);
  const toggleCodePanel = useAlgoStore((s) => s.toggleCodePanel);
  const codeLines       = useAlgoStore((s) => s.codeLines);
  const highlightedLine = useAlgoStore((s) => s.highlightedLine);
  const variables       = useAlgoStore((s) => s.variables);
  const algorithm       = useAlgoStore((s) => s.algorithm);

  return (
    <motion.aside
      className="code-panel"
      animate={{ width: isOpen ? 'var(--panel-width-code)' : '44px' }}
      transition={{ type: 'spring', stiffness: 400, damping: 36 }}
    >
      {/* Toggle handle */}
      <button
        id="code-panel-toggle"
        className="code-panel__toggle"
        onClick={toggleCodePanel}
        aria-label={isOpen ? 'Collapse code panel' : 'Expand code panel'}
        title={isOpen ? 'Collapse' : 'Show Code'}
      >
        <span className="code-panel__toggle-icon">{isOpen ? '›' : '‹'}</span>
        {!isOpen && <span className="code-panel__toggle-label">Code</span>}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="code-panel__content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {/* Header */}
            <div className="code-panel__header">
              <span className="code-panel__title">
                {algorithm?.name ?? 'Code'}
              </span>
              <span className="badge badge-accent">Python</span>
            </div>

            {/* Code view */}
            <div className="code-panel__code" role="region" aria-label="Algorithm code">
              {codeLines.length === 0 ? (
                <div className="code-panel__empty">
                  <span className="text-muted">Press Visualize to load code.</span>
                </div>
              ) : (
                codeLines.map((line, lineIdx) => {
                  const isActive = lineIdx === highlightedLine;
                  const tokens   = highlightCode(line);
                  return (
                    <motion.div
                      key={lineIdx}
                      className={`code-panel__line ${isActive ? 'code-panel__line--active' : ''}`}
                      animate={isActive ? { backgroundColor: 'rgba(108,99,255,0.12)' } : { backgroundColor: 'transparent' }}
                      transition={{ duration: 0.25 }}
                    >
                      <span className="code-panel__line-num">{lineIdx + 1}</span>
                      <span className="code-panel__line-content">
                        {tokens.map((t, ti) => (
                          <span key={ti} className={`tok-${t.type}`}>{t.text}</span>
                        ))}
                        {line === '' && <span>&nbsp;</span>}
                      </span>
                      {isActive && (
                        <motion.span
                          className="code-panel__active-indicator"
                          layoutId="active-line"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Variable inspector */}
            {Object.keys(variables).length > 0 && (
              <div className="code-panel__vars">
                <div className="code-panel__vars-header">Live Variables</div>
                <div className="code-panel__vars-grid">
                  {Object.entries(variables).map(([k, v]) => (
                    <motion.div
                      key={k}
                      className="code-panel__var"
                      initial={{ opacity: 0, x: 4 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.15 }}
                    >
                      <span className="code-panel__var-key">{k}</span>
                      <span className="code-panel__var-sep">=</span>
                      <span className="code-panel__var-val">{JSON.stringify(v)}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}
