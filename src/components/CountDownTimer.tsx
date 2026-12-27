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

  if (isPromoted) {
    return (
      <div className="order-first md:col-span-1">
        <CardWapper isExpired={isExpired} status={status} progress={progress}>
          <div className="card-body gap-2 px-5 pb-4 pt-3">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold opacity-75">
                {titleText || t("timer.defaultTitle")}
              </span>
              {isStarted && (
                <button
                  type="button"
                  onClick={handleClickReset}
                  aria-label={t("timer.action.reset")}
                  title={t("timer.action.reset")}
                  className="btn btn-circle btn-ghost btn-xs opacity-70 hover:opacity-100"
                >
                  <svg
                    aria-hidden="true"
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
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
                  "btn btn-md min-w-36 rounded-full font-semibold",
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
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-base-300/70 bg-base-100 px-4 py-2.5 transition-colors hover:border-base-content/20">
          <button
            type="button"
            onClick={handleClickCount}
            aria-label={t("timer.action.edit")}
            className="timer-count flex min-w-0 flex-1 flex-col items-start text-left focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span
              role="timer"
              aria-label={`${currentValue.hours}h ${currentValue.minutes}m ${currentValue.seconds}s`}
              className={clsx(
                "font-mono text-4xl font-light leading-none tabular-nums tracking-tight sm:text-5xl",
                isResume ? "text-base-content" : "text-base-content/60",
              )}
            >
              {formatCompactTime(
                currentValue.hours,
                currentValue.minutes,
                currentValue.seconds,
              )}
            </span>
            <span className="timer-title mt-1 max-w-full truncate text-xs font-medium text-base-content/55">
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
                className="btn btn-circle btn-ghost btn-sm text-base-content/60 hover:text-base-content"
              >
                <svg
                  aria-hidden="true"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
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
                "btn btn-circle btn-md shrink-0",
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
