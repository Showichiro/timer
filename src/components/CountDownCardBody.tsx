import { clsx } from "clsx";
import { type FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TimerStatus, TimerValue } from "../types/TimerValue";
import { Count } from "./Count";
import { Edit } from "./Edit";

export const CountDownCardBody: FC<{
  isEditing: boolean;
  defaultValues: TimerValue;
  currentValues: TimerValue;
  isExpired: boolean;
  isRunning?: boolean;
  isOvertimeRunning?: boolean;
  overtimeSeconds?: number;
  status?: TimerStatus;
  "isVisible:resume": boolean;
  "isVisible:start": boolean;
  "disabled:resume": boolean;
  "disabled:start": boolean;
  "disabled:pause": boolean;
  "disabled:reset": boolean;
  "onClick:editCancel": () => void;
  "onClick:editConfirm": (value: TimerValue) => void;
  "onClick:count": () => void;
  "onClick:start": () => void;
  "onClick:resume": () => void;
  "onClick:pause": () => void;
  "onClick:reset": () => void;
}> = ({
  isEditing,
  defaultValues,
  currentValues: { hours, minutes, seconds },
  isExpired,
  isRunning,
  isOvertimeRunning = false,
  overtimeSeconds = 0,
  status,
  "isVisible:resume": isVisibleResume,
  "isVisible:start": _isVisibleStart,
  "disabled:resume": disabledResume,
  "disabled:start": disabledStart,
  "disabled:pause": disabledPause,
  "disabled:reset": disabledReset,
  "onClick:editCancel": onClickEditCancel,
  "onClick:editConfirm": onClickEditConfirm,
  "onClick:count": onClickCount,
  "onClick:start": onClickStart,
  "onClick:resume": onClickResume,
  "onClick:pause": onClickPause,
  "onClick:reset": onClickReset,
}) => {
  const { t } = useTranslation();
  const [confirmingReset, setConfirmingReset] = useState(false);

  const effectiveRunning = isRunning ?? (!disabledPause || isOvertimeRunning);

  useEffect(() => {
    if (!confirmingReset || disabledReset) {
      setConfirmingReset(false);
      return;
    }
    const timeoutId = window.setTimeout(() => {
      setConfirmingReset(false);
    }, 3000);
    return () => window.clearTimeout(timeoutId);
  }, [confirmingReset, disabledReset]);

  const handleResetClick = () => {
    if (disabledReset) return;
    if (!confirmingReset) {
      setConfirmingReset(true);
      return;
    }
    setConfirmingReset(false);
    onClickReset();
  };

  const primaryLabel = isOvertimeRunning
    ? t("timer.action.stopOvertime")
    : effectiveRunning
      ? t("timer.action.pause")
      : isVisibleResume
        ? t("timer.action.resume")
        : t("timer.action.start");

  const primaryDisabled = isOvertimeRunning
    ? false
    : effectiveRunning
      ? disabledPause
      : isVisibleResume
        ? disabledResume
        : disabledStart;

  const handlePrimaryClick = () => {
    if (isOvertimeRunning || effectiveRunning) {
      onClickPause();
    } else if (isVisibleResume) {
      onClickResume();
    } else {
      onClickStart();
    }
  };

  return (
    <div className="card-body gap-3 px-4 pb-4 pt-2">
      {isEditing && (
        <Edit
          defaultValues={defaultValues}
          onClick:cancel={onClickEditCancel}
          onClick:confirm={onClickEditConfirm}
        />
      )}
      {!isEditing && (
        <>
          <button
            type="button"
            onClick={onClickCount}
            disabled={effectiveRunning}
            aria-label={
              effectiveRunning
                ? t("timer.action.editLocked")
                : t("timer.action.edit")
            }
            title={
              effectiveRunning
                ? t("timer.action.editLocked")
                : t("timer.action.edit")
            }
            className={clsx(
              "timer-count w-full rounded-xl py-1 transition-colors focus-visible:outline-2 focus-visible:outline-primary",
              effectiveRunning
                ? "cursor-not-allowed opacity-95"
                : "cursor-pointer hover:bg-base-200/60",
            )}
          >
            <Count
              isExpired={isExpired}
              status={status}
              hours={hours}
              minutes={minutes}
              seconds={seconds}
              overtimeSeconds={overtimeSeconds}
            />
          </button>
          <div className="card-actions timer-action grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={handlePrimaryClick}
              disabled={primaryDisabled}
              className={clsx(
                "btn btn-md text-xs sm:text-sm",
                isOvertimeRunning
                  ? "btn-error"
                  : effectiveRunning
                    ? "btn-secondary"
                    : "btn-primary",
              )}
            >
              {primaryLabel}
            </button>
            <button
              type="button"
              onClick={handleResetClick}
              disabled={disabledReset}
              className={clsx(
                "btn btn-md text-xs sm:text-sm",
                confirmingReset ? "btn-warning" : "btn-outline",
              )}
            >
              {confirmingReset
                ? t("timer.action.resetConfirm")
                : t("timer.action.reset")}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
