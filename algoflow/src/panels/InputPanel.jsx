import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useAlgoStore, { EXEC_STATE } from '../store/algoStore';
import { detectAlgorithm, getAllAlgorithms } from '../engine/detector/index';
import { parseAlgorithm, CODE_SNIPPETS } from '../engine/parser/index';
import { VIZ_TYPE } from '../store/algoStore';
import './InputPanel.css';

const ALGO_LIST = getAllAlgorithms();

const CATEGORY_ICONS = {
  'Comparison Sort': '⇅',
  'Divide & Conquer': '✂',
  'Binary Search': '◎',
  'Graph Traversal': '⬡',
  'Tree Traversal': '⊤',
  'Dynamic Programming': '▦',
};

export default function InputPanel() {
  const selectedAlgorithm = useAlgoStore((s) => s.selectedAlgorithm);
  const inputArray        = useAlgoStore((s) => s.inputArray);
  const execState         = useAlgoStore((s) => s.execState);
  const setSelectedAlgorithm = useAlgoStore((s) => s.setSelectedAlgorithm);
  const setInputArray     = useAlgoStore((s) => s.setInputArray);
  const initVisualization = useAlgoStore((s) => s.initVisualization);

  const [arrayInput, setArrayInput] = useState(inputArray.join(', '));
  const [showAlgoPicker, setShowAlgoPicker] = useState(false);
  const [arrayError, setArrayError] = useState('');

  const selectedMeta = ALGO_LIST.find((a) => a.id === selectedAlgorithm) ?? ALGO_LIST[0];

  const handleVisualize = useCallback(() => {
    // Parse array input
    let arr = inputArray;
    if (arrayInput.trim()) {
      const parsed = arrayInput.split(',').map((s) => Number(s.trim())).filter((n) => !isNaN(n));
      if (parsed.length < 2) {
        setArrayError('Need at least 2 valid numbers.');
        return;
      }
      if (parsed.length > 20) {
        setArrayError('Max 20 elements for visualization.');
        return;
      }
      arr = parsed;
      setInputArray(arr);
      setArrayError('');
    }

    const algorithm = detectAlgorithm(selectedAlgorithm);
    const steps     = parseAlgorithm(selectedAlgorithm, arr);
    const codeLines = CODE_SNIPPETS[selectedAlgorithm] ?? [];

    initVisualization({
      algorithm,
      steps,
      vizType: algorithm.vizType,
      codeLines,
    });
  }, [selectedAlgorithm, arrayInput, inputArray, setInputArray, initVisualization]);

  const handleArrayChange = (e) => {
    setArrayInput(e.target.value);
    setArrayError('');
  };

  const isRunning = execState === EXEC_STATE.RUNNING;
  const needsArray = ['bubbleSort','insertionSort','selectionSort','binarySearch','quickSort','mergeSort'].includes(selectedAlgorithm);

  return (
    <div className="input-panel">
      {/* Algorithm Selector */}
      <div className="input-panel__algo-row">
        <button
          id="algo-picker-btn"
          className="input-panel__algo-btn"
          onClick={() => setShowAlgoPicker((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={showAlgoPicker}
        >
          <span className="input-panel__algo-icon">{CATEGORY_ICONS[selectedMeta.pattern] ?? '⬡'}</span>
          <span className="input-panel__algo-name">{selectedMeta.name}</span>
          <span className="input-panel__algo-badge">{selectedMeta.complexity.time}</span>
          <span className="input-panel__algo-caret">{showAlgoPicker ? '▲' : '▼'}</span>
        </button>

        <AnimatePresence>
          {showAlgoPicker && (
            <motion.div
              className="input-panel__algo-picker"
              role="listbox"
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.15 }}
            >
              {ALGO_LIST.map((algo) => (
                <button
                  key={algo.id}
                  role="option"
                  aria-selected={algo.id === selectedAlgorithm}
                  className={`input-panel__algo-option ${algo.id === selectedAlgorithm ? 'input-panel__algo-option--selected' : ''}`}
                  onClick={() => {
                    setSelectedAlgorithm(algo.id);
                    setShowAlgoPicker(false);
                  }}
                >
                  <span className="input-panel__algo-option-icon">{CATEGORY_ICONS[algo.pattern] ?? '⬡'}</span>
                  <span className="input-panel__algo-option-name">{algo.name}</span>
                  <span className="input-panel__algo-option-tag">{algo.pattern}</span>
                  <span className="input-panel__algo-option-complexity">{algo.complexity.time}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Algorithm description */}
      <div className="input-panel__desc">
        <span className="text-muted">{selectedMeta.description}</span>
        <div className="input-panel__complexity-row">
          <span className="badge badge-accent">Time: {selectedMeta.complexity.time}</span>
          <span className="badge badge-cyan">Space: {selectedMeta.complexity.space}</span>
          <span className="badge badge-warning">{selectedMeta.pattern}</span>
        </div>
      </div>

      {/* Array input (only for array-based algorithms) */}
      {needsArray && (
        <div className="input-panel__array-row">
          <label className="input-panel__array-label" htmlFor="array-input">
            Input Array
          </label>
          <div className="input-panel__array-input-wrap">
            <input
              id="array-input"
              type="text"
              className={`input-panel__array-input ${arrayError ? 'input-panel__array-input--error' : ''}`}
              value={arrayInput}
              onChange={handleArrayChange}
              placeholder="e.g. 64, 34, 25, 12, 22, 11, 90"
              spellCheck={false}
              onKeyDown={(e) => { if (e.key === 'Enter') handleVisualize(); }}
            />
            {arrayError && (
              <motion.span
                className="input-panel__array-error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {arrayError}
              </motion.span>
            )}
          </div>
        </div>
      )}

      {/* Visualize CTA */}
      <motion.button
        id="visualize-btn"
        className="input-panel__cta"
        onClick={handleVisualize}
        disabled={isRunning}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
      >
        <span className="input-panel__cta-icon">▶</span>
        <span>Visualize</span>
        {isRunning && <span className="input-panel__cta-loading" />}
      </motion.button>
    </div>
  );
}
