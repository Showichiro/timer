import { clsx } from "clsx";
import type { FC, ReactNode } from "react";
import type { TimerStatus } from "../types/TimerValue";

const statusCardClasses: Record<TimerStatus, string> = {
  idle: "border-base-300 bg-base-100",
  paused: "border-base-content/30 bg-base-100",
  running: "border-primary bg-base-100 ring-2 ring-primary/20",
  warning: "border-warning bg-warning/10 ring-2 ring-warning/30",
  expired: "border-error bg-error/10 ring-2 ring-error/30",
};

const statusProgressClasses: Record<TimerStatus, string> = {
  idle: "bg-base-300",
  paused: "bg-base-content/40",
  running: "bg-primary",
  warning: "bg-warning",
  expired: "bg-error",
};

export const CardWapper: FC<{
  isExpired: boolean;
  status?: TimerStatus;
  progress?: number;
  children: ReactNode;
}> = ({ isExpired, status, progress, children }) => {
  const effectiveStatus: TimerStatus =
    status ?? (isExpired ? "expired" : "idle");
  const hasProgress = typeof progress === "number";

  return (
    <div
      data-status={effectiveStatus}
      className={clsx(
        "card overflow-hidden border-2 shadow-sm transition-colors duration-200",
        statusCardClasses[effectiveStatus],
      )}
    >
      {hasProgress && (
        <div className="h-1.5 w-full bg-base-200" aria-hidden="true">
          <div
            className={clsx(
              "h-full transition-all duration-300",
              statusProgressClasses[effectiveStatus],
            )}
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      )}
      {children}
    </div>
  );
};
