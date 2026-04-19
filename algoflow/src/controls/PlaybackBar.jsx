import { useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAlgoStore, { EXEC_STATE, MODES } from '../store/algoStore';
import { playExecution, pauseExecution } from '../engine/executor/StepEngine';
import './PlaybackBar.css';

const SPEED_OPTIONS = [0.25, 0.5, 1, 2, 4];
const SPEED_LABELS  = { 0.25: '¼×', 0.5: '½×', 1: '1×', 2: '2×', 4: '4×' };

export default function PlaybackBar() {
  const execState    = useAlgoStore((s) => s.execState);
  const currentStep  = useAlgoStore((s) => s.currentStep);
  const totalSteps   = useAlgoStore((s) => s.totalSteps);
  const speed        = useAlgoStore((s) => s.speed);
  const mode         = useAlgoStore((s) => s.mode);
  const algorithm    = useAlgoStore((s) => s.algorithm);
  const steps        = useAlgoStore((s) => s.steps);

  const setSpeed     = useAlgoStore((s) => s.setSpeed);
  const seekToStep   = useAlgoStore((s) => s.seekToStep);
  const stepForward  = useAlgoStore((s) => s.stepForward);
  const stepBackward = useAlgoStore((s) => s.stepBackward);
  const setMode      = useAlgoStore((s) => s.setMode);
  const toggleThinking = useAlgoStore((s) => s.toggleThinkingPanel);
  const toggleDebug  = useAlgoStore((s) => s.toggleDebugPanel);
  const isThinkingOpen = useAlgoStore((s) => s.isThinkingPanelOpen);

  const isIdle     = execState === EXEC_STATE.IDLE;
  const isRunning  = execState === EXEC_STATE.RUNNING;
  const isComplete = execState === EXEC_STATE.COMPLETE;
  const isPaused   = execState === EXEC_STATE.PAUSED;

  const canInteract = !isIdle;
  const progress    = totalSteps > 1 ? currentStep / (totalSteps - 1) : 0;

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === 'INPUT') return;
      switch (e.key) {
        case ' ':
          e.preventDefault();
          if (isRunning) pauseExecution();
          else if (canInteract) playExecution();
          break;
        case 'ArrowRight':
          if (canInteract && !isRunning) stepForward();
          break;
        case 'ArrowLeft':
          if (canInteract && !isRunning) stepBackward();
          break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isRunning, canInteract, stepForward, stepBackward]);

  const handleScrub = useCallback((e) => {
    if (!canInteract || totalSteps <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekToStep(Math.round(ratio * (totalSteps - 1)));
    if (isRunning) pauseExecution();
  }, [canInteract, totalSteps, seekToStep, isRunning]);

  const handleTogglePlay = () => {
    if (isRunning) pauseExecution();
    else            playExecution();
  };

  const currentNote = steps[currentStep]?.note ?? '';

  return (
    <div className="playback-bar">
      {/* Scrubber */}
      <div className="playback-bar__scrubber-row">
        {/* Step counter */}
        <span className="playback-bar__step-count">
          {isIdle ? '—' : `${currentStep + 1} / ${totalSteps}`}
        </span>

        {/* Scrubber track */}
        <div
          id="playback-scrubber"
          className={`playback-bar__scrubber ${!canInteract ? 'playback-bar__scrubber--disabled' : ''}`}
          onClick={handleScrub}
          role="slider"
          aria-valuemin={0}
          aria-valuemax={totalSteps - 1}
          aria-valuenow={currentStep}
          aria-label="Execution scrubber"
          tabIndex={canInteract ? 0 : -1}
        >
          <motion.div
            className="playback-bar__scrubber-fill"
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            className="playback-bar__scrubber-thumb"
            animate={{ left: `calc(${progress * 100}% - 8px)` }}
            transition={{ duration: 0.2 }}
          />
        </div>

        {/* Status note */}
        <AnimatePresence mode="wait">
          {currentNote && (
            <motion.span
              key={currentNote}
              className="playback-bar__note"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {currentNote}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Controls row */}
      <div className="playback-bar__controls">
        {/* Left: playback controls */}
        <div className="playback-bar__left">
          {/* Step backward */}
          <button
            id="step-back-btn"
            className="playback-bar__btn tooltip"
            data-tip="Step Back (←)"
            disabled={!canInteract || isRunning || currentStep === 0}
            onClick={stepBackward}
            aria-label="Step backward"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M4 3h1.5v4.5L12 3v10L5.5 8.5V13H4V3z"/>
            </svg>
          </button>

          {/* Play / Pause */}
          <motion.button
            id="play-pause-btn"
            className="playback-bar__play-btn"
            disabled={isIdle || isComplete}
            onClick={handleTogglePlay}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            aria-label={isRunning ? 'Pause' : 'Play'}
          >
            <AnimatePresence mode="wait" initial={false}>
              {isRunning ? (
                <motion.svg
                  key="pause"
                  width="18" height="18" viewBox="0 0 18 18" fill="currentColor"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.12 }}
                >
                  <rect x="4" y="3" width="3.5" height="12" rx="1"/>
                  <rect x="10.5" y="3" width="3.5" height="12" rx="1"/>
                </motion.svg>
              ) : (
                <motion.svg
                  key="play"
                  width="18" height="18" viewBox="0 0 18 18" fill="currentColor"
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.7, opacity: 0 }}
                  transition={{ duration: 0.12 }}
                >
                  <path d="M5 3l10 6-10 6V3z"/>
                </motion.svg>
              )}
            </AnimatePresence>
            {isComplete && <span className="playback-bar__complete-badge">Done</span>}
          </motion.button>

          {/* Step forward */}
          <button
            id="step-forward-btn"
            className="playback-bar__btn tooltip"
            data-tip="Step (→)"
            disabled={!canInteract || isRunning || isComplete}
            onClick={stepForward}
            aria-label="Step forward"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M12 3h-1.5v4.5L4 3v10l6.5-4.5V13H12V3z"/>
            </svg>
          </button>

          {/* Divider */}
          <div className="divider-v" style={{ height: 24 }} />

          {/* Keyboard hint */}
          <span className="playback-bar__hint">Space = Play/Pause  ←→ = Step</span>
        </div>

        {/* Center: algorithm info */}
        <div className="playback-bar__center">
          {algorithm && (
            <motion.div
              className="playback-bar__algo-info"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <span className="playback-bar__algo-name">{algorithm.name}</span>
              <span className="badge badge-warning">{algorithm.complexity.time}</span>
              <span className="badge badge-cyan">{algorithm.complexity.space}</span>
            </motion.div>
          )}
        </div>

        {/* Right: Speed + mode toggles */}
        <div className="playback-bar__right">
          {/* Speed selector */}
          <div className="playback-bar__speed" role="group" aria-label="Playback speed">
            {SPEED_OPTIONS.map((s) => (
              <button
                key={s}
                id={`speed-${s.toString().replace('.','')}`}
                className={`playback-bar__speed-btn ${speed === s ? 'playback-bar__speed-btn--active' : ''}`}
                onClick={() => setSpeed(s)}
                aria-pressed={speed === s}
                aria-label={`Speed ${SPEED_LABELS[s]}`}
              >
                {SPEED_LABELS[s]}
              </button>
            ))}
          </div>

          <div className="divider-v" style={{ height: 24 }} />

          {/* Thinking mode toggle */}
          <button
            id="thinking-mode-btn"
            className={`playback-bar__mode-btn ${isThinkingOpen ? 'playback-bar__mode-btn--active' : ''} tooltip`}
            data-tip="Thinking Mode"
            onClick={toggleThinking}
          >
            🧠
          </button>
        </div>
      </div>
    </div>
  );
}
