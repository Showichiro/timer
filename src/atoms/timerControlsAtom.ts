import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";

/** Global sound mute preference persisted in localStorage. */
export const isMutedAtom = atomWithStorage<boolean>("timerMuted", false);

/** Monotonic counter incremented when the user triggers "Pause All". */
export const pauseAllSignalAtom = atom<number>(0);

/** Map of active timer instance IDs currently running (including overtime). */
export const runningTimersMapAtom = atom<Record<string, boolean>>({});

/** Derived count of currently running timers across the grid. */
export const runningTimerCountAtom = atom((get) => {
  const map = get(runningTimersMapAtom);
  return Object.values(map).filter(Boolean).length;
});
