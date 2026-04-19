// ============================================================
// ALGOFLOW ZUSTAND STORE
// ============================================================

import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';

// Available visualization modes
export const MODES = {
  NORMAL:    'normal',
  THINKING:  'thinking',
  DEBUG:     'debug',
  INTERVIEW: 'interview',
  COMPARE:   'compare',
  REVERSE:   'reverse',
};

// Execution states
export const EXEC_STATE = {
  IDLE:     'idle',
  RUNNING:  'running',
  PAUSED:   'paused',
  COMPLETE: 'complete',
  ERROR:    'error',
};

// Supported visualization types
export const VIZ_TYPE = {
  ARRAY:  'array',
  TREE:   'tree',
  GRAPH:  'graph',
  STACK:  'stack',
  DP:     'dp',
};

const DEFAULT_ARRAY = [64, 34, 25, 12, 22, 11, 90];

const useAlgoStore = create(
  subscribeWithSelector((set, get) => ({
    // ── Input State ──
    inputMode: 'preset',           // 'code' | 'problem' | 'preset'
    inputCode: '',
    inputArray: [...DEFAULT_ARRAY],
    inputProblem: '',
    selectedAlgorithm: 'bubbleSort',

    // ── Execution State ──
    execState: EXEC_STATE.IDLE,
    steps: [],
    currentStep: 0,
    totalSteps: 0,
    speed: 1,                      // 0.25 | 0.5 | 1 | 2 | 4

    // ── Detected Algorithm Metadata ──
    algorithm: null,
    /*  {
     *    id: string,
     *    name: string,
     *    pattern: string,
     *    complexity: { time: string, space: string },
     *    vizType: VIZ_TYPE,
     *    description: string,
     *  }
     */

    // ── Visualization State ──
    vizType: VIZ_TYPE.ARRAY,
    arrayState: [...DEFAULT_ARRAY],
    treeState: null,
    graphState: null,
    stackState: [],
    dpState: null,
    highlightedIndices: {},        // { index: 'comparing' | 'swapping' | 'sorted' | 'pivot' | 'active' }
    highlightedLine: -1,
    variables: {},                 // live variable snapshot at current step
    codeLines: [],

    // ── UI State ──
    mode: MODES.NORMAL,
    isCodePanelOpen: true,
    isThinkingPanelOpen: false,
    isDebugPanelOpen: false,
    showAlgoInfo: false,

    // ── Thinking Mode State ──
    thinkingNotes: [],             // reasoning notes for current step

    // ── Debug Mode State ──
    debugIssues: [],               // detected issues: { type, step, message, severity }

    // ── Interview Mode State ──
    interviewStarted: false,
    interviewTimeLimit: 25 * 60,   // seconds
    interviewTimeElapsed: 0,
    interviewHintsRevealed: 0,

    // ── Compare Mode State ──
    compareAlgorithm: 'insertionSort',
    compareSteps: [],
    compareCurrentStep: 0,

    // ── Learning State ──
    sessionHistory: [],            // [{ algorithm, steps, time, correct }]
    weakTopics: [],

    // ── Actions ──

    setMode: (mode) => set({ mode }),
    setSpeed: (speed) => set({ speed }),
    setInputMode: (inputMode) => set({ inputMode }),
    setInputCode: (inputCode) => set({ inputCode }),
    setInputArray: (inputArray) => set({ inputArray }),
    setSelectedAlgorithm: (selectedAlgorithm) => set({ selectedAlgorithm }),
    toggleCodePanel: () => set((s) => ({ isCodePanelOpen: !s.isCodePanelOpen })),
    toggleThinkingPanel: () =>
      set((s) => ({ isThinkingPanelOpen: !s.isThinkingPanelOpen })),
    toggleDebugPanel: () =>
      set((s) => ({ isDebugPanelOpen: !s.isDebugPanelOpen })),

    initVisualization: ({ algorithm, steps, vizType, codeLines }) => {
      set({
        algorithm,
        steps,
        totalSteps: steps.length,
        currentStep: 0,
        vizType,
        codeLines,
        execState: EXEC_STATE.PAUSED,
        highlightedIndices: {},
        highlightedLine: -1,
        variables: {},
        thinkingNotes: [],
        debugIssues: [],
        arrayState: [...get().inputArray],
        treeState: null,
        graphState: null,
        stackState: [],
        dpState: null,
      });
      // Apply step 0
      get().applyStep(0);
    },

    applyStep: (stepIndex) => {
      const { steps } = get();
      if (!steps || stepIndex < 0 || stepIndex >= steps.length) return;

      const step = steps[stepIndex];
      set({
        currentStep: stepIndex,
        highlightedIndices: step.highlights || {},
        highlightedLine: step.line ?? -1,
        variables: step.variables || {},
        arrayState: step.arrayState ? [...step.arrayState] : get().arrayState,
        treeState: step.treeState ?? get().treeState,
        graphState: step.graphState ?? get().graphState,
        stackState: step.stackState ?? get().stackState,
        dpState: step.dpState ?? get().dpState,
        thinkingNotes: step.thinking || [],
        debugIssues: step.debugIssues || [],
      });
    },

    stepForward: () => {
      const { currentStep, totalSteps, applyStep, execState } = get();
      if (currentStep < totalSteps - 1) {
        applyStep(currentStep + 1);
      } else {
        set({ execState: EXEC_STATE.COMPLETE });
      }
    },

    stepBackward: () => {
      const { currentStep, applyStep } = get();
      if (currentStep > 0) {
        applyStep(currentStep - 1);
      }
    },

    seekToStep: (stepIndex) => {
      const { totalSteps, applyStep } = get();
      const clamped = Math.max(0, Math.min(stepIndex, totalSteps - 1));
      applyStep(clamped);
    },

    setExecState: (execState) => set({ execState }),

    reset: () => {
      set({
        execState: EXEC_STATE.IDLE,
        steps: [],
        currentStep: 0,
        totalSteps: 0,
        highlightedIndices: {},
        highlightedLine: -1,
        variables: {},
        arrayState: [...get().inputArray],
        thinkingNotes: [],
        debugIssues: [],
      });
    },

    startInterview: () =>
      set({ interviewStarted: true, interviewTimeElapsed: 0, interviewHintsRevealed: 0 }),

    revealInterviewHint: () =>
      set((s) => ({ interviewHintsRevealed: s.interviewHintsRevealed + 1 })),

    tickInterviewTimer: () =>
      set((s) => ({ interviewTimeElapsed: s.interviewTimeElapsed + 1 })),

    recordSession: (entry) =>
      set((s) => ({ sessionHistory: [...s.sessionHistory, entry] })),
  }))
);

export default useAlgoStore;
