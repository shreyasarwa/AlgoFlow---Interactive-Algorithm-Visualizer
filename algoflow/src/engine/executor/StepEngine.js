// ============================================================
// STEP ENGINE — Interval-based auto-play runner
// ============================================================

import useAlgoStore, { EXEC_STATE } from '../../store/algoStore';

let _intervalId = null;

const SPEED_TO_MS = {
  0.25: 2400,
  0.5:  1200,
  1:    600,
  2:    300,
  4:    150,
};

function getDelay(speed) {
  return SPEED_TO_MS[speed] ?? 600;
}

export function playExecution() {
  const store = useAlgoStore.getState();
  if (store.execState === EXEC_STATE.COMPLETE) return;

  store.setExecState(EXEC_STATE.RUNNING);
  clearInterval(_intervalId);

  _intervalId = setInterval(() => {
    const s = useAlgoStore.getState();
    if (s.currentStep >= s.totalSteps - 1) {
      clearInterval(_intervalId);
      s.setExecState(EXEC_STATE.COMPLETE);
      return;
    }
    if (s.execState !== EXEC_STATE.RUNNING) {
      clearInterval(_intervalId);
      return;
    }
    s.stepForward();
  }, getDelay(store.speed));
}

export function pauseExecution() {
  clearInterval(_intervalId);
  useAlgoStore.getState().setExecState(EXEC_STATE.PAUSED);
}

export function stopExecution() {
  clearInterval(_intervalId);
  useAlgoStore.getState().reset();
}

// Subscribe to speed changes → restart interval at new rate
useAlgoStore.subscribe(
  (state) => state.speed,
  (speed) => {
    const s = useAlgoStore.getState();
    if (s.execState === EXEC_STATE.RUNNING) {
      pauseExecution();
      playExecution();
    }
  }
);

export default { playExecution, pauseExecution, stopExecution };
