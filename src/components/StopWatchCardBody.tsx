import { clsx } from "clsx";
import { type FC, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TimerStatus, TimerValue } from "../types/TimerValue";
import { Count } from "./Count";

export const StopWatchCardBody: FC<{
  currentValues: TimerValue;
  isRunning?: boolean;
  status?: TimerStatus;
  "isVisible:resume": boolean;
  "isVisible:start": boolean;
  "disabled:resume": boolean;
  "disabled:start": boolean;
  "disabled:pause": boolean;
  "disabled:reset": boolean;
  "onClick:start": () => void;
  "onClick:resume": () => void;
  "onClick:pause": () => void;
  "onClick:reset": () => void;
}> = ({
  currentValues: { hours, minutes, seconds },
  isRunning,
  status,
  "isVisible:resume": isVisibleResume,
  "isVisible:start": _isVisibleStart,
  "disabled:resume": disabledResume,
  "disabled:start": disabledStart,
  "disabled:pause": disabledPause,
  "disabled:reset": disabledReset,
  "onClick:start": onClickStart,
  "onClick:resume": onClickResume,
  "onClick:pause": onClickPause,
  "onClick:reset": onClickReset,
}) => {
  const { t } = useTranslation();
  const [confirmingReset, setConfirmingReset] = useState(false);
  const effectiveRunning = isRunning ?? !disabledPause;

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

  const primaryLabel = effectiveRunning
    ? t("timer.action.pause")
    : isVisibleResume
      ? t("timer.action.resume")
      : t("timer.action.start");

  const primaryDisabled = effectiveRunning
    ? disabledPause
    : isVisibleResume
      ? disabledResume
      : disabledStart;

  const handlePrimaryClick = () => {
    if (effectiveRunning) {
      onClickPause();
    } else if (isVisibleResume) {
      onClickResume();
    } else {
      onClickStart();
    }
  };

  return (
    <div className="card-body gap-3 px-4 pb-4 pt-2">
      <div className="py-1">
        <Count
          isExpired={false}
          status={status}
          hours={hours}
          minutes={minutes}
          seconds={seconds}
        />
      </div>
      <div className="card-actions timer-action grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          onClick={handlePrimaryClick}
          disabled={primaryDisabled}
          className={clsx(
            "btn btn-md text-xs sm:text-sm",
            effectiveRunning ? "btn-secondary" : "btn-primary",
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
    </div>
  );
};
