import { type PrimitiveAtom, useAtom } from "jotai";
import { type FC, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import type { TimerType } from "../hooks/useTimerList";
import type { TimerValue } from "../types/TimerValue";

const hourOptions = Array.from({ length: 100 }, (_, value) => value);
const minuteSecondOptions = Array.from({ length: 60 }, (_, value) => value);

const presets: ReadonlyArray<{ label: string; seconds: number }> = [
  { label: "6m", seconds: 360 },
  { label: "3m", seconds: 180 },
  { label: "4m", seconds: 240 },
  { label: "2m", seconds: 120 },
];

const adjustments: ReadonlyArray<{ label: string; delta: number }> = [
  { label: "-1m", delta: -60 },
  { label: "-30s", delta: -30 },
  { label: "+30s", delta: 30 },
  { label: "+1m", delta: 60 },
];

const MAX_TOTAL_SECONDS = 99 * 3600 + 59 * 60 + 59;
const DISMISS_DRAG_PX = 90;

const DEFAULT_COUNTDOWN_VALUE: TimerValue = {
  hours: 0,
  minutes: 6,
  seconds: 0,
};

const toTotalSeconds = (v: TimerValue) =>
  (Number(v.hours) || 0) * 3600 +
  (Number(v.minutes) || 0) * 60 +
  (Number(v.seconds) || 0);

const fromTotalSeconds = (totalSeconds: number): TimerValue => {
  const clamped = Math.max(0, Math.min(MAX_TOTAL_SECONDS, totalSeconds));
  return {
    hours: Math.floor(clamped / 3600),
    minutes: Math.floor((clamped % 3600) / 60),
    seconds: clamped % 60,
  };
};

type Props = {
  titleAtom: PrimitiveAtom<string>;
  defaultValues?: TimerValue;
  type?: TimerType;
  onChangeType?: (type: TimerType) => void;
  onClose: () => void;
  onConfirm?: (value: TimerValue) => void;
  onDelete: () => void;
};

/**
 * Responsive edit sheet rendered via portal to avoid clipping inside
 * containing blocks (backdrop-blur, transform, overflow):
 * - Mobile (< md): half-modal bottom sheet with swipe-down-to-dismiss
 *   and pull-to-refresh suppression on iOS Safari
 * - Desktop (>= md): right-side drawer
 */
export const EditSheet: FC<Props> = ({
  titleAtom,
  defaultValues,
  type = "countdown",
  onChangeType,
  onClose,
  onConfirm,
  onDelete,
}) => {
  const { t } = useTranslation();
  const [title, setTitle] = useAtom(titleAtom);
  const [draftTitle, setDraftTitle] = useState(title);
  const [draftType, setDraftType] = useState<TimerType>(type);
  const [draftValue, setDraftValue] = useState<TimerValue>(
    defaultValues ?? DEFAULT_COUNTDOWN_VALUE,
  );
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const backdropRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const dragStartYRef = useRef<number | null>(null);
  const dragOffsetYRef = useRef(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Lock background page scroll and suppress iOS Safari pull-to-refresh while open.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overscrollBehavior = "none";

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, []);

  // Prevent touch scrolling/pull-to-refresh on backdrop.
  useEffect(() => {
    const backdrop = backdropRef.current;
    if (!backdrop) return;
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
    };
    backdrop.addEventListener("touchmove", handleTouchMove, { passive: false });
    return () => backdrop.removeEventListener("touchmove", handleTouchMove);
  }, []);

  // Swipe-down-to-dismiss on mobile using non-passive touchmove so iOS Safari
  // does not trigger pull-to-refresh when dragging the sheet downward.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const isMobile = () => window.innerWidth < 768;

    const handleTouchStart = (e: TouchEvent) => {
      if (!isMobile() || e.touches.length !== 1) return;
      if (sheet.scrollTop > 0) return;
      dragStartYRef.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (dragStartYRef.current === null || e.touches.length !== 1) return;
      const deltaY = e.touches[0].clientY - dragStartYRef.current;
      if (deltaY > 0 && sheet.scrollTop <= 0) {
        e.preventDefault();
        dragOffsetYRef.current = deltaY;
        setIsDragging(true);
        setDragOffsetY(deltaY);
      }
    };

    const finishDrag = () => {
      if (dragStartYRef.current === null) return;
      const offset = dragOffsetYRef.current;
      dragStartYRef.current = null;
      dragOffsetYRef.current = 0;
      setIsDragging(false);
      if (offset >= DISMISS_DRAG_PX) {
        onCloseRef.current();
      } else {
        setDragOffsetY(0);
      }
    };

    sheet.addEventListener("touchstart", handleTouchStart, { passive: true });
    sheet.addEventListener("touchmove", handleTouchMove, { passive: false });
    sheet.addEventListener("touchend", finishDrag, { passive: true });
    sheet.addEventListener("touchcancel", finishDrag, { passive: true });

    return () => {
      sheet.removeEventListener("touchstart", handleTouchStart);
      sheet.removeEventListener("touchmove", handleTouchMove);
      sheet.removeEventListener("touchend", finishDrag);
      sheet.removeEventListener("touchcancel", finishDrag);
    };
  }, []);

  const handleSave = () => {
    setTitle(draftTitle);
    if (draftType === "countdown" && onConfirm && defaultValues) {
      onConfirm(draftValue);
    }
    if (onChangeType && draftType !== type) {
      onChangeType(draftType);
    }
    onClose();
  };

  const applyTotal = (totalSeconds: number) => {
    setDraftValue(fromTotalSeconds(totalSeconds));
  };

  const handleAdjust = (delta: number) => {
    applyTotal(toTotalSeconds(draftValue) + delta);
  };

  const showCountdownFields =
    draftType === "countdown" && Boolean(onConfirm && defaultValues);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden overscroll-none bg-black/50 backdrop-blur-[1px] md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t("timer.action.edit")}
    >
      <button
        ref={backdropRef}
        type="button"
        className="absolute inset-0 cursor-default touch-none"
        aria-label={t("timer.action.cancel")}
        onClick={onClose}
      />
      <div
        ref={sheetRef}
        style={
          dragOffsetY > 0
            ? {
                transform: `translateY(${dragOffsetY}px)`,
                transition: isDragging ? "none" : "transform 0.2s ease-out",
              }
            : {
                transition: isDragging ? "none" : "transform 0.2s ease-out",
              }
        }
        className="animate-sheet-up animate-drawer-in relative z-10 flex max-h-[85dvh] w-full flex-col gap-5 overflow-y-auto overscroll-contain rounded-t-3xl bg-base-100 px-5 pb-8 pt-4 shadow-2xl md:h-full md:max-h-none md:w-96 md:rounded-l-2xl md:rounded-tr-none"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-base-300 md:hidden" />

        <div className="flex items-center justify-between">
          <button
            type="button"
            className="btn btn-circle btn-ghost btn-sm"
            onClick={onClose}
            aria-label={t("timer.action.cancel")}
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
                strokeWidth="2.2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <button
            type="button"
            className="btn btn-circle btn-primary btn-sm"
            onClick={handleSave}
            aria-label={t("timer.action.confirm")}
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
                strokeWidth="2.5"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </button>
        </div>

        {onChangeType && (
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-base-200/70 p-1">
            <button
              type="button"
              aria-pressed={draftType === "countdown"}
              onClick={() => setDraftType("countdown")}
              className={`btn btn-sm rounded-xl border-none ${
                draftType === "countdown"
                  ? "bg-base-100 text-base-content shadow-sm"
                  : "btn-ghost text-base-content/60"
              }`}
            >
              {t("header.menu.timer.countdown")}
            </button>
            <button
              type="button"
              aria-pressed={draftType === "stopwatch"}
              onClick={() => setDraftType("stopwatch")}
              className={`btn btn-sm rounded-xl border-none ${
                draftType === "stopwatch"
                  ? "bg-base-100 text-base-content shadow-sm"
                  : "btn-ghost text-base-content/60"
              }`}
            >
              {t("header.menu.timer.stopwatch")}
            </button>
          </div>
        )}

        {showCountdownFields && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <label className="flex items-center justify-center gap-1 rounded-2xl bg-base-200/70 px-2 py-2">
                <select
                  className="select select-ghost select-sm w-full font-mono text-2xl font-bold tabular-nums focus:outline-none"
                  aria-label={t("timer.unit.hours")}
                  value={draftValue.hours}
                  onChange={(e) =>
                    setDraftValue((prev) => ({
                      ...prev,
                      hours: Number(e.target.value),
                    }))
                  }
                >
                  {hourOptions.map((value) => (
                    <option key={`h-${value}`} value={value}>
                      {String(value).padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <span className="text-xs opacity-60">h</span>
              </label>
              <label className="flex items-center justify-center gap-1 rounded-2xl bg-base-200/70 px-2 py-2">
                <select
                  className="select select-ghost select-sm w-full font-mono text-2xl font-bold tabular-nums focus:outline-none"
                  aria-label={t("timer.unit.minutes")}
                  value={draftValue.minutes}
                  onChange={(e) =>
                    setDraftValue((prev) => ({
                      ...prev,
                      minutes: Number(e.target.value),
                    }))
                  }
                >
                  {minuteSecondOptions.map((value) => (
                    <option key={`m-${value}`} value={value}>
                      {String(value).padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <span className="text-xs opacity-60">m</span>
              </label>
              <label className="flex items-center justify-center gap-1 rounded-2xl bg-base-200/70 px-2 py-2">
                <select
                  className="select select-ghost select-sm w-full font-mono text-2xl font-bold tabular-nums focus:outline-none"
                  aria-label={t("timer.unit.seconds")}
                  value={draftValue.seconds}
                  onChange={(e) =>
                    setDraftValue((prev) => ({
                      ...prev,
                      seconds: Number(e.target.value),
                    }))
                  }
                >
                  {minuteSecondOptions.map((value) => (
                    <option key={`s-${value}`} value={value}>
                      {String(value).padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <span className="text-xs opacity-60">s</span>
              </label>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {presets.map((preset) => {
                const isSelected =
                  toTotalSeconds(draftValue) === preset.seconds;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    className={`btn btn-sm font-mono tabular-nums ${
                      isSelected ? "btn-primary" : "btn-outline border-base-300"
                    }`}
                    onClick={() => applyTotal(preset.seconds)}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-4 gap-2">
              {adjustments.map((adj) => (
                <button
                  key={adj.label}
                  type="button"
                  className="btn btn-xs btn-soft font-mono tabular-nums"
                  onClick={() => handleAdjust(adj.delta)}
                >
                  {adj.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <input
          type="text"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          aria-label="timer name"
          placeholder={
            draftType === "stopwatch"
              ? t("timer.type.stopwatch")
              : t("timer.defaultTitle")
          }
          className="input input-bordered w-full rounded-2xl bg-base-200/40 text-base font-medium"
        />

        <div className="mt-auto pt-2">
          <button
            type="button"
            className="btn btn-ghost w-full rounded-2xl text-error hover:bg-error/10"
            onClick={() => {
              onDelete();
              onClose();
            }}
          >
            {t("timer.action.delete")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
