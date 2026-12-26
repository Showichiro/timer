import { type PrimitiveAtom, useAtom } from "jotai";
import { type FC, useCallback, useEffect, useRef, useState } from "react";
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
const DISMISS_DRAG_PX = 96;
const PROJECTION_MS = 180;
const FLICK_VELOCITY_PX_PER_MS = 0.5;
const RUBBER_BAND_RESISTANCE = 0.22;
const BACKDROP_MAX_ALPHA = 0.5;

const SPRING_STIFFNESS = 360;
const SPRING_DAMPING = 32;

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

type TouchSample = { y: number; t: number };

const isMobile = () => typeof window !== "undefined" && window.innerWidth < 768;

type Props = {
  titleAtom: PrimitiveAtom<string>;
  defaultValues?: TimerValue;
  type?: TimerType;
  onChangeType?: (type: TimerType) => void;
  onChangeValue?: (value: TimerValue) => void;
  onClose: () => void;
  onDelete: () => void;
};

/**
 * Responsive edit sheet with instant auto-save and fluid gesture physics:
 * - No save button: title, time, presets, and type persist immediately on change.
 * - VisualViewport-aware positioning keeps the name input above the iOS keyboard.
 * - Velocity-continuous spring & Projection handle swipe-down-to-dismiss cleanly.
 */
export const EditSheet: FC<Props> = ({
  titleAtom,
  defaultValues,
  type = "countdown",
  onChangeType,
  onChangeValue,
  onClose,
  onDelete,
}) => {
  const { t } = useTranslation();
  const [title, setTitle] = useAtom(titleAtom);
  const [value, setValue] = useState<TimerValue>(
    defaultValues ?? DEFAULT_COUNTDOWN_VALUE,
  );
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [viewportHeight, setViewportHeight] = useState<number | null>(null);

  const backdropRef = useRef<HTMLButtonElement>(null);
  const backdropBgRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const dragStartYRef = useRef<number | null>(null);
  const dragStartOffsetRef = useRef(0);
  const offsetYRef = useRef(0);
  const velocityRef = useRef(0);
  const samplesRef = useRef<TouchSample[]>([]);
  const rafRef = useRef<number | null>(null);
  const isClosingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const applyVisuals = useCallback((y: number) => {
    offsetYRef.current = y;
    const sheet = sheetRef.current;
    const bg = backdropBgRef.current;
    if (sheet) {
      sheet.style.transform = y === 0 ? "" : `translateY(${y}px)`;
    }
    if (bg) {
      const sheetHeight = sheet?.offsetHeight || 400;
      const progress = Math.max(0, Math.min(1, y / sheetHeight));
      bg.style.backgroundColor = `rgba(0, 0, 0, ${(BACKDROP_MAX_ALPHA * (1 - progress)).toFixed(3)})`;
    }
  }, []);

  const animateSpringTo = useCallback(
    (target: number, initialVelocityPxPerMs: number, onDone?: () => void) => {
      stopAnimation();
      let lastTime = performance.now();
      let position = offsetYRef.current;
      let velocity = initialVelocityPxPerMs * 1000;

      const step = (now: number) => {
        const dt = Math.min(0.032, (now - lastTime) / 1000);
        lastTime = now;

        const force = -SPRING_STIFFNESS * (position - target);
        const dampingForce = -SPRING_DAMPING * velocity;
        velocity += (force + dampingForce) * dt;
        position += velocity * dt;

        applyVisuals(position);

        const settled =
          Math.abs(position - target) < 0.8 && Math.abs(velocity) < 12;
        if (settled) {
          applyVisuals(target);
          velocityRef.current = 0;
          rafRef.current = null;
          onDone?.();
          return;
        }
        velocityRef.current = velocity / 1000;
        rafRef.current = requestAnimationFrame(step);
      };

      rafRef.current = requestAnimationFrame(step);
    },
    [applyVisuals, stopAnimation],
  );

  const dismissWithAnimation = useCallback(
    (initialVelocityPxPerMs = 0) => {
      if (isClosingRef.current) return;
      isClosingRef.current = true;
      if (!isMobile()) {
        onCloseRef.current();
        return;
      }
      const target = (sheetRef.current?.offsetHeight || 480) + 24;
      animateSpringTo(target, Math.max(0.2, initialVelocityPxPerMs), () => {
        onCloseRef.current();
      });
    },
    [animateSpringTo],
  );

  useEffect(() => () => stopAnimation(), [stopAnimation]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismissWithAnimation();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [dismissWithAnimation]);

  // Track iOS Safari visualViewport so the sheet lifts above the software keyboard.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const updateViewport = () => {
      if (!isMobile()) {
        setKeyboardInset(0);
        setViewportHeight(null);
        return;
      }
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setKeyboardInset(inset);
      setViewportHeight(vv.height);
    };

    updateViewport();
    vv.addEventListener("resize", updateViewport);
    vv.addEventListener("scroll", updateViewport);
    window.addEventListener("resize", updateViewport);
    return () => {
      vv.removeEventListener("resize", updateViewport);
      vv.removeEventListener("scroll", updateViewport);
      window.removeEventListener("resize", updateViewport);
    };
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

  // Fluid swipe-down-to-dismiss with velocity continuity, rubber-band resistance,
  // interruptibility, and Projection on mobile.
  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;

    const recordSample = (y: number) => {
      const now = performance.now();
      const samples = samplesRef.current;
      samples.push({ y, t: now });
      while (samples.length > 0 && now - samples[0].t > 120) {
        samples.shift();
      }
    };

    const computeVelocity = () => {
      const samples = samplesRef.current;
      if (samples.length < 2) return 0;
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dt = last.t - first.t;
      return dt > 0 ? (last.y - first.y) / dt : 0;
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (!isMobile() || e.touches.length !== 1 || isClosingRef.current) return;
      if (sheet.scrollTop > 0) return;

      stopAnimation();
      const y = e.touches[0].clientY;
      dragStartYRef.current = y;
      dragStartOffsetRef.current = offsetYRef.current;
      samplesRef.current = [{ y, t: performance.now() }];
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (
        dragStartYRef.current === null ||
        e.touches.length !== 1 ||
        isClosingRef.current
      ) {
        return;
      }
      const clientY = e.touches[0].clientY;
      const rawOffset =
        dragStartOffsetRef.current + (clientY - dragStartYRef.current);

      if (sheet.scrollTop <= 0 && (rawOffset > 0 || offsetYRef.current !== 0)) {
        e.preventDefault();
        recordSample(clientY);
        const dampedY =
          rawOffset < 0 ? rawOffset * RUBBER_BAND_RESISTANCE : rawOffset;
        applyVisuals(dampedY);
      }
    };

    const finishDrag = () => {
      if (dragStartYRef.current === null || isClosingRef.current) return;
      const velocity = computeVelocity();
      const currentY = offsetYRef.current;
      dragStartYRef.current = null;
      samplesRef.current = [];

      const projectedY = currentY + velocity * PROJECTION_MS;
      const shouldDismiss =
        currentY > 0 &&
        (projectedY >= DISMISS_DRAG_PX ||
          (velocity >= FLICK_VELOCITY_PX_PER_MS && currentY >= 24));

      if (shouldDismiss) {
        dismissWithAnimation(velocity);
      } else {
        animateSpringTo(0, velocity);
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
  }, [animateSpringTo, applyVisuals, dismissWithAnimation, stopAnimation]);

  const updateValue = (next: TimerValue) => {
    setValue(next);
    onChangeValue?.(next);
  };

  const applyTotal = (totalSeconds: number) => {
    updateValue(fromTotalSeconds(totalSeconds));
  };

  const handleAdjust = (delta: number) => {
    applyTotal(toTotalSeconds(value) + delta);
  };

  const handleDelete = () => {
    onDelete();
    onClose();
  };

  const showCountdownFields = type === "countdown" && Boolean(onChangeValue);

  return createPortal(
    <div
      ref={backdropBgRef}
      style={{
        backgroundColor: `rgba(0, 0, 0, ${BACKDROP_MAX_ALPHA})`,
        paddingBottom: keyboardInset > 0 ? `${keyboardInset}px` : undefined,
      }}
      className="fixed inset-0 z-50 flex items-end justify-center overflow-hidden overscroll-none backdrop-blur-[1px] md:items-stretch md:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={t("timer.action.edit")}
    >
      <button
        ref={backdropRef}
        type="button"
        className="absolute inset-0 cursor-default touch-none"
        aria-label={t("timer.action.cancel")}
        onClick={() => dismissWithAnimation()}
      />
      <div
        ref={sheetRef}
        style={
          viewportHeight !== null
            ? { maxHeight: `${Math.max(200, viewportHeight - 16)}px` }
            : undefined
        }
        className="animate-sheet-up animate-drawer-in relative z-10 flex max-h-[85dvh] w-full flex-col gap-4 overflow-y-auto overscroll-contain rounded-t-3xl bg-base-100 px-5 pb-8 pt-4 shadow-2xl will-change-transform md:h-full md:max-h-none md:w-96 md:rounded-l-2xl md:rounded-tr-none"
      >
        <div className="mx-auto h-1 w-10 rounded-full bg-base-300 md:hidden" />

        <div className="flex items-center justify-start">
          <button
            type="button"
            className="btn btn-circle btn-ghost btn-sm"
            onClick={() => dismissWithAnimation()}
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
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={(e) => {
            const target = e.currentTarget;
            window.setTimeout(() => {
              target.scrollIntoView({ block: "nearest", behavior: "smooth" });
            }, 150);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.currentTarget.blur();
            }
          }}
          autoComplete="off"
          autoCorrect="off"
          enterKeyHint="done"
          aria-label="timer name"
          placeholder={
            type === "stopwatch"
              ? t("timer.type.stopwatch")
              : t("timer.defaultTitle")
          }
          className="input input-bordered w-full rounded-2xl bg-base-200/40 text-base font-medium"
        />

        {onChangeType && (
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-base-200/70 p-1">
            <button
              type="button"
              aria-pressed={type === "countdown"}
              onClick={() => {
                if (type !== "countdown") onChangeType("countdown");
              }}
              className={`btn btn-sm rounded-xl border-none ${
                type === "countdown"
                  ? "bg-base-100 text-base-content shadow-sm"
                  : "btn-ghost text-base-content/60"
              }`}
            >
              {t("header.menu.timer.countdown")}
            </button>
            <button
              type="button"
              aria-pressed={type === "stopwatch"}
              onClick={() => {
                if (type !== "stopwatch") onChangeType("stopwatch");
              }}
              className={`btn btn-sm rounded-xl border-none ${
                type === "stopwatch"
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
                  value={value.hours}
                  onChange={(e) =>
                    updateValue({
                      ...value,
                      hours: Number(e.target.value),
                    })
                  }
                >
                  {hourOptions.map((option) => (
                    <option key={`h-${option}`} value={option}>
                      {String(option).padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <span className="text-xs opacity-60">h</span>
              </label>
              <label className="flex items-center justify-center gap-1 rounded-2xl bg-base-200/70 px-2 py-2">
                <select
                  className="select select-ghost select-sm w-full font-mono text-2xl font-bold tabular-nums focus:outline-none"
                  aria-label={t("timer.unit.minutes")}
                  value={value.minutes}
                  onChange={(e) =>
                    updateValue({
                      ...value,
                      minutes: Number(e.target.value),
                    })
                  }
                >
                  {minuteSecondOptions.map((option) => (
                    <option key={`m-${option}`} value={option}>
                      {String(option).padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <span className="text-xs opacity-60">m</span>
              </label>
              <label className="flex items-center justify-center gap-1 rounded-2xl bg-base-200/70 px-2 py-2">
                <select
                  className="select select-ghost select-sm w-full font-mono text-2xl font-bold tabular-nums focus:outline-none"
                  aria-label={t("timer.unit.seconds")}
                  value={value.seconds}
                  onChange={(e) =>
                    updateValue({
                      ...value,
                      seconds: Number(e.target.value),
                    })
                  }
                >
                  {minuteSecondOptions.map((option) => (
                    <option key={`s-${option}`} value={option}>
                      {String(option).padStart(2, "0")}
                    </option>
                  ))}
                </select>
                <span className="text-xs opacity-60">s</span>
              </label>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {presets.map((preset) => {
                const isSelected = toTotalSeconds(value) === preset.seconds;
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

        <div className="mt-auto pt-2">
          <button
            type="button"
            className="btn btn-ghost w-full rounded-2xl text-error hover:bg-error/10"
            onClick={handleDelete}
          >
            {t("timer.action.delete")}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
};
