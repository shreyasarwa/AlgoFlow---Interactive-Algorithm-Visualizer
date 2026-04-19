import { Suspense, lazy } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import useAlgoStore, { VIZ_TYPE } from './store/algoStore';
import InputPanel from './panels/InputPanel';
import CodePanel from './panels/CodePanel';
import PlaybackBar from './controls/PlaybackBar';
import ThinkingPanel from './panels/ThinkingPanel';

// Lazy load visualizers
const ArrayVisualizer   = lazy(() => import('./visualizers/ArrayVisualizer'));
const TreeVisualizer    = lazy(() => import('./visualizers/TreeVisualizer'));
const GraphVisualizer   = lazy(() => import('./visualizers/GraphVisualizer'));
const DPTableVisualizer = lazy(() => import('./visualizers/DPTableVisualizer'));

import './styles/global.css';
import './App.css';

function VisualizerRouter() {
  const vizType  = useAlgoStore((s) => s.vizType);
  const execState = useAlgoStore((s) => s.execState);

  // Idle splash screen
  if (execState === 'idle') {
    return <IdleSplash />;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={vizType}
        className="viz-router"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.22 }}
      >
        <Suspense fallback={<div className="viz-loading">Loading visualizer…</div>}>
          {vizType === VIZ_TYPE.ARRAY   && <ArrayVisualizer />}
          {vizType === VIZ_TYPE.TREE    && <TreeVisualizer />}
          {vizType === VIZ_TYPE.GRAPH   && <GraphVisualizer />}
          {vizType === VIZ_TYPE.DP      && <DPTableVisualizer />}
          {vizType === VIZ_TYPE.STACK   && <ArrayVisualizer />}
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function IdleSplash() {
  return (
    <div className="idle-splash">
      <motion.div
        className="idle-splash__inner"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        {/* Animated logo */}
        <div className="idle-splash__logo">
          {[4, 7, 3, 9, 2, 6, 5, 8].map((h, i) => (
            <motion.div
              key={i}
              className="idle-splash__bar"
              style={{ height: `${h * 8}px` }}
              animate={{
                height: [`${h * 8}px`, `${(h % 4 + 3) * 8}px`, `${h * 8}px`],
                backgroundColor: [
                  'var(--color-state-default)',
                  'var(--color-accent)',
                  'var(--color-state-sorted)',
                ],
              }}
              transition={{
                repeat: Infinity,
                duration: 1.8,
                delay: i * 0.12,
                ease: 'easeInOut',
              }}
            />
          ))}
        </div>

        <h1 className="idle-splash__title">AlgoFlow</h1>
        <p className="idle-splash__subtitle">
          Select an algorithm and press{' '}
          <span className="idle-splash__highlight">Visualize</span>{' '}
          to begin.
        </p>

        <div className="idle-splash__features">
          {[
            { icon: '▶', label: 'Step-by-step execution' },
            { icon: '🧠', label: 'Thinking mode reasoning' },
            { icon: '⏪', label: 'Time travel debugging' },
            { icon: '⌨', label: 'Space/←→ shortcuts' },
          ].map(({ icon, label }) => (
            <div key={label} className="idle-splash__feature">
              <span className="idle-splash__feature-icon">{icon}</span>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

export default function App() {
  const isThinkingOpen = useAlgoStore((s) => s.isThinkingPanelOpen);

  return (
    <div className="app">
      {/* Header */}
      <header className="app__header">
        <div className="app__header-left">
          <div className="app__logo">
            <span className="app__logo-icon">⬡</span>
            <span className="app__logo-name">AlgoFlow</span>
          </div>
          <div className="app__header-divider" />
          <span className="app__header-tagline">Interactive Algorithm Visualizer</span>
        </div>
        <div className="app__header-right">
          <a
            href="https://github.com"
            className="app__header-link"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.49.5.09.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.605-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.09.39-1.984 1.029-2.682-.103-.254-.446-1.27.098-2.646 0 0 .84-.269 2.75 1.025A9.565 9.565 0 0112 6.844a9.56 9.56 0 012.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.376.202 2.392.1 2.646.64.698 1.028 1.592 1.028 2.682 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.163 22 16.417 22 12c0-5.523-4.477-10-10-10z"/>
            </svg>
          </a>
        </div>
      </header>

      {/* Input panel */}
      <InputPanel />

      {/* Main: visualization canvas + code panel */}
      <main className="app__main">
        {/* Canvas */}
        <div className="app__canvas">
          <VisualizerRouter />
          {/* Floating thinking panel */}
          <AnimatePresence>
            {isThinkingOpen && <ThinkingPanel />}
          </AnimatePresence>
        </div>

        {/* Code panel */}
        <CodePanel />
      </main>

      {/* Playback controls */}
      <PlaybackBar />
    </div>
  );
}
