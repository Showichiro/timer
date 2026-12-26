import { clsx } from "clsx";
import type { PrimitiveAtom } from "jotai";
import { type FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TimerType } from "../hooks/useTimerList";
import type { TimerStatus } from "../types/TimerValue";
import Title from "./Title";

const statusBadgeClasses: Record<TimerStatus, string> = {
  idle: "badge-ghost",
  paused: "badge-neutral",
  running: "badge-primary",
  warning: "badge-warning",
  expired: "badge-error",
};

export const CardTitle: FC<{
  titleAtom: PrimitiveAtom<string>;
  timerType?: TimerType;
  status?: TimerStatus;
  isOvertimeRunning?: boolean;
  "onClick:deleteButton": () => void;
}> = ({
  titleAtom,
  timerType,
  status,
  isOvertimeRunning = false,
  "onClick:deleteButton": onClickDeleteButton,
}) => {
  const { t } = useTranslation();
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!confirmingDelete) return;
    const timeoutId = window.setTimeout(() => {
      setConfirmingDelete(false);
    }, 3000);
    return () => window.clearTimeout(timeoutId);
  }, [confirmingDelete]);

  const handleDeleteClick = () => {
    if (!confirmingDelete) {
      setConfirmingDelete(true);
      return;
    }
    setConfirmingDelete(false);
    onClickDeleteButton();
  };

  const statusLabel = status
    ? isOvertimeRunning && status === "expired"
      ? t("timer.status.overtime")
      : t(`timer.status.${status}`)
    : null;

  return (
    <div className="flex flex-col gap-1.5 px-3 pt-3">
      {(timerType || statusLabel) && (
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {timerType && (
              <span className="badge badge-outline badge-xs">
                {t(`timer.type.${timerType}`)}
              </span>
            )}
            {status && statusLabel && (
              <span
                className={clsx(
                  "badge badge-xs font-medium",
                  statusBadgeClasses[status],
                )}
              >
                {statusLabel}
              </span>
            )}
          </div>
          {confirmingDelete && (
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => setConfirmingDelete(false)}
            >
              {t("timer.action.cancel")}
            </button>
          )}
        </div>
      )}
      <div className="card-title flex items-center gap-2">
        <Title titleAtom={titleAtom} />
        <div className="card-actions flex-none">
          <button
            onClick={handleDeleteClick}
            type="button"
            className={clsx(
              "btn btn-sm timer-delete whitespace-nowrap",
              confirmingDelete ? "btn-error px-2.5" : "btn-ghost btn-circle",
            )}
            aria-label={
              confirmingDelete
                ? t("timer.action.deleteConfirm")
                : "delete timer"
            }
          >
            {confirmingDelete ? (
              <span className="text-xs font-bold">
                {t("timer.action.deleteConfirm")}
              </span>
            ) : (
              <svg
                role="img"
                aria-label="delete"
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
