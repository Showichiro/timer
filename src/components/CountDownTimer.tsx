import { clsx } from "clsx";
import { type PrimitiveAtom, useAtomValue } from "jotai";
import type { FC } from "react";
import { useTranslation } from "react-i18next";
import type { Timer, TimerType } from "../hooks/useTimerList";
import useTimerValue from "../hooks/useTimerValue";
import { CardWapper } from "./CardWrapper";
import { Count } from "./Count";
import { EditSheet } from "./EditSheet";
import { SwipeToDeleteRow } from "./SwipeToDeleteRow";

type TimerProps = {
  timerAtom: PrimitiveAtom<Timer>;
  onChangeType?: (type: TimerType) => void;
  onClickDelete: () => void;
  playClickSound: () => void;
  playTimeUpSound: () => void;
};

const pad2 = (value: number) =>
  String(Math.max(0, Math.floor(value))).padStart(2, "0");

const formatCompactTime = (h: number, m: number, s: number) =>
  h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`;

export const CountDownTimer: FC<TimerProps> = ({
  timerAtom,
  onChangeType,
  onClickDelete,
  playClickSound,
  playTimeUpSound,
}) => {
  const { t } = useTranslation();
  const {
    title,
    timerValue: {
      defaultTimerValue,
      currentValue,
      handleChangeTimerValue,
      handleClickCount,
      handleClickEditCancel,
      handleClickPause,
      handleClickReset,
      handleClickResume,
      handleClickStart,
      isEditing,
      isExpired,
      isOvertimeRunning,
      overtimeSeconds,
      isResume,
      isRunning,
      isStarted,
      status,
      progress,
    },
  } = useTimerValue({
    playClickSound,
    playTimeUpSound,
    timerAtom,
  });

  const titleText = useAtomValue(title);
  const isActiveRunning = isRunning || isOvertimeRunning;
  const isZeroDuration =
    defaultTimerValue.hours === 0 &&
    defaultTimerValue.minutes === 0 &&
    defaultTimerValue.seconds === 0;
  const isPromoted = isActiveRunning || isExpired;

  const editSheet = isEditing && (
    <EditSheet
      titleAtom={title}
      defaultValues={defaultTimerValue}
      type="countdown"
      onChangeType={onChangeType}
      onChangeValue={handleChangeTimerValue}
      onClose={handleClickEditCancel}
      onDelete={onClickDelete}
    />
  );

  const handleToggle = () => {
    if (isActiveRunning) {
      handleClickPause();
    } else if (isResume) {
      handleClickResume();
    } else {
      handleClickStart();
    }
  };

  const alertBadgeLabel =
    isOvertimeRunning && status === "expired"
      ? t("timer.status.overtime")
      : status === "expired"
        ? t("timer.status.expired")
        : status === "warning"
          ? t("timer.status.warning")
          : null;

  if (isPromoted) {
    return (
      <div className="order-first md:col-span-1">
        <CardWapper isExpired={isExpired} status={status} progress={progress}>
          <div className="card-body gap-2 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate text-sm font-semibold text-base-content/80">
                  {titleText || t("timer.defaultTitle")}
                </span>
                {alertBadgeLabel && (
                  <span
                    className={clsx(
                      "badge badge-sm shrink-0 gap-1 font-semibold",
                      status === "expired" ? "badge-error" : "badge-warning",
                    )}
                  >
                    <svg
                      aria-hidden="true"
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3.5 w-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.2"
                        d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
                      />
                    </svg>
                    {alertBadgeLabel}
                  </span>
                )}
              </div>
              {isStarted && (
                <button
                  type="button"
                  onClick={handleClickReset}
                  aria-label={t("timer.action.reset")}
                  title={t("timer.action.reset")}
                  className="btn btn-circle btn-ghost h-11 w-11 min-h-11 shrink-0 text-base-content/75 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  <svg
                    aria-hidden="true"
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
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </button>
              )}
            </div>

            <Count
              isExpired={isExpired}
              status={status}
              hours={currentValue.hours}
              minutes={currentValue.minutes}
              seconds={currentValue.seconds}
              overtimeSeconds={overtimeSeconds}
            />

            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={
                  isExpired && !isOvertimeRunning
                    ? handleClickReset
                    : handleToggle
                }
                aria-label={
                  isOvertimeRunning
                    ? t("timer.action.stopOvertime")
                    : isActiveRunning
                      ? t("timer.action.pause")
                      : t("timer.action.reset")
                }
                className={clsx(
                  "btn min-h-11 min-w-36 rounded-full px-5 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                  isExpired ? "btn-error" : "btn-primary",
                )}
              >
                {isOvertimeRunning
                  ? t("timer.action.stopOvertime")
                  : isActiveRunning
                    ? t("timer.action.pause")
                    : t("timer.action.reset")}
              </button>
            </div>
          </div>
        </CardWapper>
        {editSheet}
      </div>
    );
  }

  return (
    <div className="order-2 col-span-full">
      <SwipeToDeleteRow onDelete={onClickDelete}>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-base-300/70 bg-base-100 px-4 py-3 transition-colors hover:border-base-content/20">
          <button
            type="button"
            onClick={handleClickCount}
            aria-label={t("timer.action.edit")}
            className="timer-count flex min-h-11 min-w-0 flex-1 flex-col items-start justify-center rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span
              role="timer"
              aria-label={`${currentValue.hours}h ${currentValue.minutes}m ${currentValue.seconds}s`}
              className={clsx(
                "font-mono text-4xl font-light leading-none tabular-nums tracking-tight sm:text-5xl",
                isResume ? "text-base-content" : "text-base-content/75",
              )}
            >
              {formatCompactTime(
                currentValue.hours,
                currentValue.minutes,
                currentValue.seconds,
              )}
            </span>
            <span className="timer-title mt-1 max-w-full truncate text-sm font-medium text-base-content/75">
              {titleText || t("timer.defaultTitle")}
            </span>
          </button>

          <div className="timer-action flex flex-none items-center gap-2">
            {isResume && (
              <button
                type="button"
                onClick={handleClickReset}
                aria-label={t("timer.action.reset")}
                title={t("timer.action.reset")}
                className="btn btn-circle btn-ghost h-11 w-11 min-h-11 text-base-content/75 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <svg
                  aria-hidden="true"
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
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            )}
            <button
              type="button"
              disabled={isZeroDuration}
              aria-label={
                isResume ? t("timer.action.resume") : t("timer.action.start")
              }
              title={
                isResume ? t("timer.action.resume") : t("timer.action.start")
              }
              onClick={handleToggle}
              className={clsx(
                "btn btn-circle h-12 w-12 min-h-12 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                isResume
                  ? "btn-primary"
                  : "bg-base-200 text-base-content hover:btn-primary",
              )}
            >
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M9 6v12l10-6z" />
              </svg>
            </button>
          </div>
        </div>
      </SwipeToDeleteRow>

      {editSheet}
    </div>
  );
};
