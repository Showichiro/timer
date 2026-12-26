/**
 * Represents a timer duration or displayed time with hours, minutes, and seconds.
 */
export type TimerValue = {
  hours: number;
  minutes: number;
  seconds: number;
};

/**
 * Visual lifecycle state of a timer card.
 */
export type TimerStatus = "idle" | "paused" | "running" | "warning" | "expired";
