import { useAtomValue, useSetAtom } from "jotai";
import { useCallback, useEffect, useId, useRef } from "react";
import { useStopwatch } from "react-timer-hook";
import {
  pauseAllSignalAtom,
  runningTimersMapAtom,
} from "../atoms/timerControlsAtom";
import type { TimerStatus } from "../types/TimerValue";

type Args = {
  playClickSound: () => void;
};

/**
 * Returns state and handlers for a stopwatch timer, synchronized with global Pause All controls.
 */
export const useStopWatchValue = ({ playClickSound }: Args) => {
  const instanceId = useId();
  const {
    hours,
    minutes,
    seconds,
    start,
    isRunning,
    pause,
    reset,
    totalSeconds,
  } = useStopwatch({ autoStart: false });

  const setRunningTimersMap = useSetAtom(runningTimersMapAtom);
  useEffect(() => {
    setRunningTimersMap((prev) => {
      if (prev[instanceId] === isRunning) return prev;
      return { ...prev, [instanceId]: isRunning };
    });
  }, [instanceId, isRunning, setRunningTimersMap]);

  useEffect(() => {
    return () => {
      setRunningTimersMap((prev) => {
        if (!(instanceId in prev)) return prev;
        const next = { ...prev };
        delete next[instanceId];
        return next;
      });
    };
  }, [instanceId, setRunningTimersMap]);

  const pauseAllSignal = useAtomValue(pauseAllSignalAtom);
  const lastPauseSignalRef = useRef(pauseAllSignal);
  useEffect(() => {
    if (pauseAllSignal === lastPauseSignalRef.current) return;
    lastPauseSignalRef.current = pauseAllSignal;
    if (isRunning) {
      pause();
    }
  }, [pauseAllSignal, isRunning, pause]);

  const handleClickStart = useCallback(() => {
    playClickSound();
    start();
  }, [start, playClickSound]);

  const handleClickPause = useCallback(() => {
    playClickSound();
    pause();
  }, [pause, playClickSound]);

  const isStarted = totalSeconds > 0;
  const isResume = !isRunning && isStarted;
  const status: TimerStatus = isRunning
    ? "running"
    : isStarted
      ? "paused"
      : "idle";

  const handleClickReset = useCallback(() => {
    playClickSound();
    reset(new Date(), false);
  }, [playClickSound, reset]);

  return {
    hours,
    minutes,
    seconds,
    isRunning,
    isStarted,
    isResume,
    status,
    handleClickStart,
    handleClickPause,
    handleClickResume: handleClickStart,
    handleClickReset,
  };
};
