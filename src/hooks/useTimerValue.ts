import { type PrimitiveAtom, useAtomValue, useSetAtom } from "jotai";
import { useAtomCallback } from "jotai/utils";
import { focusAtom } from "jotai-optics";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTimer } from "react-timer-hook";
import {
  pauseAllSignalAtom,
  runningTimersMapAtom,
} from "../atoms/timerControlsAtom";
import type { TimerStatus, TimerValue } from "../types/TimerValue";
import { convertTimerValueToTimeStamp } from "../utils/convertTimerValueToTimeStamp";
import type { Timer } from "./useTimerList";

type Args = {
  timerAtom: PrimitiveAtom<Timer>;
  playClickSound: () => void;
  playTimeUpSound: () => void;
};

const normalizeTimerValue = (value?: TimerValue): TimerValue => ({
  hours: Math.max(0, Number(value?.hours ?? 0) || 0),
  minutes: Math.max(0, Number(value?.minutes ?? 6) || 0),
  seconds: Math.max(0, Number(value?.seconds ?? 0) || 0),
});

const toTotalSeconds = ({ hours, minutes, seconds }: TimerValue) =>
  hours * 3600 + minutes * 60 + seconds;

const getWarningThreshold = (defaultSeconds: number) => {
  if (defaultSeconds > 60) return 60;
  if (defaultSeconds > 30) return 30;
  if (defaultSeconds > 10) return 10;
  return 0;
};

const useTimerValue = ({
  playClickSound,
  playTimeUpSound,
  timerAtom,
}: Args) => {
  const instanceId = useId();

  // title
  const titleAtomRef = useRef(
    focusAtom(timerAtom, (optic) => optic.prop("title")),
  );

  // timerValue
  const timerValueAtomRef = useRef(
    focusAtom(timerAtom, (optic) => optic.prop("timerValue")),
  );

  const timerValue = useAtomValue(timerValueAtomRef.current);

  const changeTimerValue = useAtomCallback(
    useCallback((_get, set, nextTimerValue: TimerValue) => {
      set(timerValueAtomRef.current, nextTimerValue);
    }, []),
  );

  const defaultTimerValue = useMemo(
    () =>
      timerValue
        ? {
            hours: Math.max(0, Number(timerValue.hours) || 0),
            minutes: Math.max(0, Number(timerValue.minutes) || 0),
            seconds: Math.max(0, Number(timerValue.seconds) || 0),
          }
        : normalizeTimerValue(),
    [timerValue],
  );

  const defaultSeconds = toTotalSeconds(defaultTimerValue);
  const defaultSecondsRef = useRef(defaultSeconds);
  defaultSecondsRef.current = defaultSeconds;

  const [overtimeSeconds, setOvertimeSeconds] = useState(0);
  const [isOvertimeRunning, setIsOvertimeRunning] = useState(false);

  // Keep a stable onExpire for react-timer-hook; always call the latest play fn.
  const playTimeUpSoundRef = useRef(playTimeUpSound);
  playTimeUpSoundRef.current = playTimeUpSound;
  const handleExpire = useCallback(() => {
    playTimeUpSoundRef.current();
    if (defaultSecondsRef.current > 0) {
      setIsOvertimeRunning(true);
    }
  }, []);

  const { hours, minutes, seconds, isRunning, pause, start, restart, resume } =
    useTimer({
      expiryTimestamp: convertTimerValueToTimeStamp(defaultTimerValue),
      autoStart: false,
      onExpire: handleExpire,
    });

  useEffect(() => {
    if (!isOvertimeRunning) return;
    const intervalId = window.setInterval(() => {
      setOvertimeSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [isOvertimeRunning]);

  const remainingSeconds = toTotalSeconds({ hours, minutes, seconds });
  const isExpired = defaultSeconds > 0 && remainingSeconds === 0;
  const isStarted = defaultSeconds > remainingSeconds || overtimeSeconds > 0;
  const isResume = !isRunning && !isExpired && isStarted;
  const isActiveRunning = isRunning || isOvertimeRunning;

  const warningThreshold = getWarningThreshold(defaultSeconds);
  const isWarning =
    !isExpired &&
    (isRunning || isStarted) &&
    warningThreshold > 0 &&
    remainingSeconds <= warningThreshold;

  const status: TimerStatus = isExpired
    ? "expired"
    : isWarning
      ? "warning"
      : isRunning
        ? "running"
        : isStarted
          ? "paused"
          : "idle";

  const progress =
    defaultSeconds > 0
      ? Math.max(0, Math.min(100, (remainingSeconds / defaultSeconds) * 100))
      : 0;

  // Register running state for global header controls ("Pause all")
  const setRunningTimersMap = useSetAtom(runningTimersMapAtom);
  useEffect(() => {
    setRunningTimersMap((prev) => {
      if (prev[instanceId] === isActiveRunning) return prev;
      return { ...prev, [instanceId]: isActiveRunning };
    });
  }, [instanceId, isActiveRunning, setRunningTimersMap]);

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

  // Listen to global Pause All signal
  const pauseAllSignal = useAtomValue(pauseAllSignalAtom);
  const lastPauseSignalRef = useRef(pauseAllSignal);
  useEffect(() => {
    if (pauseAllSignal === lastPauseSignalRef.current) return;
    lastPauseSignalRef.current = pauseAllSignal;
    if (isRunning) {
      pause();
    }
    if (isOvertimeRunning) {
      setIsOvertimeRunning(false);
    }
  }, [pauseAllSignal, isRunning, isOvertimeRunning, pause]);

  const handleClickStart = useCallback(() => {
    if (defaultSecondsRef.current === 0) return;
    playClickSound();
    setOvertimeSeconds(0);
    setIsOvertimeRunning(false);
    start();
  }, [start, playClickSound]);

  const handleClickPause = useCallback(() => {
    playClickSound();
    if (isRunning) {
      pause();
    }
    if (isOvertimeRunning) {
      setIsOvertimeRunning(false);
    }
  }, [playClickSound, pause, isRunning, isOvertimeRunning]);

  const handleClickResume = useCallback(() => {
    playClickSound();
    resume();
  }, [playClickSound, resume]);

  const handleClickReset = useCallback(() => {
    playClickSound();
    setIsOvertimeRunning(false);
    setOvertimeSeconds(0);
    restart(convertTimerValueToTimeStamp(defaultTimerValue), false);
  }, [restart, playClickSound, defaultTimerValue]);

  const [isEditing, setIsEditing] = useState(false);

  const handleClickCount = useCallback(() => {
    if (isActiveRunning) return;
    setIsEditing(true);
  }, [isActiveRunning]);

  const handleChangeTimerValue = useCallback(
    (nextTimerValue: TimerValue) => {
      const normalized = {
        hours: Math.max(0, Math.min(99, Number(nextTimerValue.hours) || 0)),
        minutes: Math.max(0, Math.min(59, Number(nextTimerValue.minutes) || 0)),
        seconds: Math.max(0, Math.min(59, Number(nextTimerValue.seconds) || 0)),
      };
      changeTimerValue(normalized);
      setIsOvertimeRunning(false);
      setOvertimeSeconds(0);
      restart(convertTimerValueToTimeStamp(normalized), false);
    },
    [restart, changeTimerValue],
  );

  const handleClickEditConfirm = useCallback(
    (nextTimerValue: TimerValue) => {
      handleChangeTimerValue(nextTimerValue);
      setIsEditing(false);
    },
    [handleChangeTimerValue],
  );

  const handleClickEditCancel = useCallback(() => setIsEditing(false), []);

  return {
    title: titleAtomRef.current,
    timerValue: {
      defaultTimerValue,
      isExpired,
      isStarted,
      isResume,
      isRunning,
      isOvertimeRunning,
      overtimeSeconds,
      isEditing,
      status,
      progress,
      currentValue: { hours, minutes, seconds },
      handleClickPause,
      handleClickReset,
      handleClickResume,
      handleClickStart,
      handleClickCount,
      handleChangeTimerValue,
      handleClickEditConfirm,
      handleClickEditCancel,
    },
  };
};
export default useTimerValue;
