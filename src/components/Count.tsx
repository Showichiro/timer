import { clsx } from "clsx";
import type { FC } from "react";
import type { TimerStatus } from "../types/TimerValue";

type Props = {
  isExpired: boolean;
  hours: number;
  minutes: number;
  seconds: number;
  status?: TimerStatus;
  overtimeSeconds?: number;
};

const pad2 = (value: number) =>
  String(Math.max(0, Math.floor(value))).padStart(2, "0");

const formatOvertime = (totalSeconds: number) => {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h > 0 ? `+${pad2(h)}:${pad2(m)}:${pad2(s)}` : `+${pad2(m)}:${pad2(s)}`;
};

export const Count: FC<Props> = ({
  hours,
  minutes,
  seconds,
  isExpired,
  status,
  overtimeSeconds = 0,
}) => {
  const effectiveStatus: TimerStatus =
    status ?? (isExpired ? "expired" : "idle");

  return (
    <div className="flex flex-col items-center justify-center py-2">
      <span
        role="timer"
        aria-label={`${hours}h ${minutes}m ${seconds}s`}
        className={clsx(
          "flex items-baseline justify-center font-mono font-bold tabular-nums tracking-tight",
          "text-5xl sm:text-6xl xl:text-5xl 2xl:text-6xl",
          {
            "text-error": effectiveStatus === "expired",
            "text-warning": effectiveStatus === "warning",
            "text-primary": effectiveStatus === "running",
            "text-base-content":
              effectiveStatus === "idle" || effectiveStatus === "paused",
          },
        )}
      >
        <span>{pad2(hours)}</span>
        <span className="mx-0.5 opacity-60">:</span>
        <span>{pad2(minutes)}</span>
        <span className="mx-0.5 opacity-60">:</span>
        <span>{pad2(seconds)}</span>
      </span>
      {overtimeSeconds > 0 && (
        <span className="mt-1 font-mono text-lg font-bold tabular-nums text-error">
          {formatOvertime(overtimeSeconds)}
        </span>
      )}
    </div>
  );
};
