import { motion, AnimatePresence } from 'framer-motion';
import useAlgoStore from '../store/algoStore';
import './DPTableVisualizer.css';

export default function DPTableVisualizer() {
  const dpState   = useAlgoStore((s) => s.dpState);
  const steps     = useAlgoStore((s) => s.steps);
  const current   = useAlgoStore((s) => s.currentStep);
  const note      = steps[current]?.note ?? '';

  if (!dpState) {
    return (
      <div className="dp-viz dp-viz--empty">
        <p className="text-muted">DP table will appear here when visualization starts.</p>
      </div>
    );
  }

  const { dp, current: curr, n } = dpState;

  return (
    <div className="dp-viz">
      <div className="dp-viz__status">
        <span className="dp-viz__note">{note}</span>
        <span className="dp-viz__label">Fibonacci DP Table</span>
      </div>

      {/* Index row */}
      <div className="dp-viz__table-wrap">
        <div className="dp-viz__row dp-viz__row--header">
          {dp.map((_, i) => (
            <div key={i} className="dp-viz__cell dp-viz__cell--header">
              i={i}
            </div>
          ))}
        </div>

        {/* Value row */}
        <div className="dp-viz__row">
          {dp.map((val, i) => {
            const isCurrent  = i === curr;
            const isFilled   = val !== null;
            const isPrev     = i === curr - 1 || i === curr - 2;

            return (
              <motion.div
                key={i}
                className={[
                  'dp-viz__cell',
                  isCurrent ? 'dp-viz__cell--current'  : '',
                  isPrev    ? 'dp-viz__cell--prev'      : '',
                  isFilled && !isCurrent && !isPrev ? 'dp-viz__cell--filled' : '',
                  !isFilled ? 'dp-viz__cell--empty' : '',
                ].join(' ')}
                animate={{
                  scale: isCurrent ? 1.12 : 1,
                  y: isCurrent ? -4 : 0,
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              >
                <AnimatePresence mode="wait">
                  {isFilled ? (
                    <motion.span
                      key={`val-${i}-${val}`}
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {val}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="empty"
                      className="dp-viz__cell-empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      ?
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>

        {/* Arrows for recurrence */}
        {curr >= 2 && (
          <div className="dp-viz__recurrence">
            <span className="dp-viz__recurrence-text">
              F({curr}) = F({curr-1}) + F({curr-2}) = {dp[curr-1] ?? '?'} + {dp[curr-2] ?? '?'}
              {dp[curr] !== null && ` = ${dp[curr]}`}
            </span>
          </div>
        )}
      </div>

      {/* Visual bar chart for filled values */}
      <div className="dp-viz__bars">
        {dp.map((val, i) => {
          const max = Math.max(...dp.filter(v => v !== null), 1);
          const h = val !== null ? Math.max((val / max) * 80, 4) : 4;
          return (
            <motion.div
              key={i}
              className={`dp-viz__bar ${i === curr ? 'dp-viz__bar--active' : val !== null ? 'dp-viz__bar--filled' : ''}`}
              animate={{ height: `${h}%` }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          );
        })}
      </div>
    </div>
  );
}
