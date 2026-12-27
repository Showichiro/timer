import { clsx } from "clsx";
import { type PrimitiveAtom, useAtomValue } from "jotai";
import { type FC, useState } from "react";
import { useTranslation } from "react-i18next";
import { useStopWatchValue } from "../hooks/useStopWatchValue";
import type { TimerType } from "../hooks/useTimerList";
import { CardWapper } from "./CardWrapper";
import { Count } from "./Count";
import { EditSheet } from "./EditSheet";
import { SwipeToDeleteRow } from "./SwipeToDeleteRow";

type StopWatchProps = {
  titleAtom: PrimitiveAtom<string>;
  onChangeType?: (type: TimerType) => void;
  onClickDelete: () => void;
  playClickSound: () => void;
};

const pad2 = (value: number) =>
  String(Math.max(0, Math.floor(value))).padStart(2, "0");

const formatCompactTime = (h: number, m: number, s: number) =>
  h > 0 ? `${h}:${pad2(m)}:${pad2(s)}` : `${m}:${pad2(s)}`;

export const StopWatch: FC<StopWatchProps> = ({
  titleAtom,
  onChangeType,
  onClickDelete,
  playClickSound,
}) => {
  const { t } = useTranslation();
  const titleText = useAtomValue(titleAtom);
  const [isEditing, setIsEditing] = useState(false);

  const {
    isResume,
    isRunning,
    hours,
    handleClickPause,
    handleClickReset,
    handleClickResume,
    handleClickStart,
    isStarted,
    minutes,
    seconds,
    status,
  } = useStopWatchValue({ playClickSound });

  const handleToggle = () => {
    if (isRunning) {
      handleClickPause();
    } else if (isResume) {
      handleClickResume();
    } else {
      handleClickStart();
    }
  };

  if (isRunning) {
    return (
      <div className="order-first md:col-span-1">
        <CardWapper isExpired={false} status={status}>
          <div className="card-body gap-2 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-semibold text-base-content/80">
                {titleText || t("timer.type.stopwatch")}
              </span>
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
              isExpired={false}
              status={status}
              hours={hours}
              minutes={minutes}
              seconds={seconds}
            />

            <div className="flex items-center justify-center pt-1">
              <button
                type="button"
                onClick={handleClickPause}
                className="btn btn-primary min-h-11 min-w-36 rounded-full px-5 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                {t("timer.action.pause")}
              </button>
            </div>
          </div>
        </CardWapper>
      </div>
    );
  }

  return (
    <div className="order-2 col-span-full">
      <SwipeToDeleteRow onDelete={onClickDelete}>
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-base-300/70 bg-base-100 px-4 py-3 transition-colors hover:border-base-content/20">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            aria-label={t("timer.action.edit")}
            className="timer-count flex min-h-11 min-w-0 flex-1 flex-col items-start justify-center rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span
              role="timer"
              aria-label={`${hours}h ${minutes}m ${seconds}s`}
              className={clsx(
                "font-mono text-4xl font-light leading-none tabular-nums tracking-tight sm:text-5xl",
                isResume ? "text-base-content" : "text-base-content/75",
              )}
            >
              {formatCompactTime(hours, minutes, seconds)}
            </span>
            <span className="timer-title mt-1 max-w-full truncate text-sm font-medium text-base-content/75">
              {titleText || t("timer.type.stopwatch")}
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

      {isEditing && (
        <EditSheet
          titleAtom={titleAtom}
          type="stopwatch"
          onChangeType={onChangeType}
          onClose={() => setIsEditing(false)}
          onDelete={onClickDelete}
        />
      )}
    </div>
  );
};
