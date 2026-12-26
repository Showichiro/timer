import type { FC } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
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

const fromTotalSeconds = (totalSeconds: number): TimerValue => {
  const clamped = Math.max(0, Math.min(MAX_TOTAL_SECONDS, totalSeconds));
  return {
    hours: Math.floor(clamped / 3600),
    minutes: Math.floor((clamped % 3600) / 60),
    seconds: clamped % 60,
  };
};

type Props = {
  defaultValues: TimerValue;
  "onClick:cancel": () => void;
  "onClick:confirm": (data: TimerValue) => void;
};

export const Edit: FC<Props> = ({
  defaultValues,
  "onClick:cancel": onClickCancel,
  "onClick:confirm": onClickConfirm,
}) => {
  const {
    handleSubmit: onSubmit,
    register,
    getValues,
    setValue,
  } = useForm<TimerValue>({
    defaultValues,
  });
  const { t } = useTranslation();

  const applyTotalSeconds = (totalSeconds: number) => {
    const next = fromTotalSeconds(totalSeconds);
    setValue("hours", next.hours, { shouldDirty: true });
    setValue("minutes", next.minutes, { shouldDirty: true });
    setValue("seconds", next.seconds, { shouldDirty: true });
  };

  const handleAdjust = (delta: number) => {
    const current = getValues();
    const total =
      (Number(current.hours) || 0) * 3600 +
      (Number(current.minutes) || 0) * 60 +
      (Number(current.seconds) || 0);
    applyTotalSeconds(total + delta);
  };

  return (
    <form onSubmit={onSubmit(onClickConfirm)} className="space-y-3">
      <div className="grid grid-cols-4 gap-1.5">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className="btn btn-xs btn-outline font-mono tabular-nums"
            onClick={() => applyTotalSeconds(preset.seconds)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-1.5">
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

      <div className="grid grid-cols-3 gap-2">
        <label className="flex items-center gap-1">
          <select
            className="select select-sm w-full font-mono tabular-nums"
            aria-label={t("timer.unit.hours")}
            {...register("hours", { valueAsNumber: true })}
          >
            {hourOptions.map((value) => (
              <option key={`hours-${value}`} value={value}>
                {value}
              </option>
            ))}
          </select>
          <span className="text-xs opacity-60">h</span>
        </label>
        <label className="flex items-center gap-1">
          <select
            className="select select-sm w-full font-mono tabular-nums"
            aria-label={t("timer.unit.minutes")}
            {...register("minutes", { valueAsNumber: true })}
          >
            {minuteSecondOptions.map((value) => (
              <option key={`minutes-${value}`} value={value}>
                {value}
              </option>
            ))}
          </select>
          <span className="text-xs opacity-60">m</span>
        </label>
        <label className="flex items-center gap-1">
          <select
            className="select select-sm w-full font-mono tabular-nums"
            aria-label={t("timer.unit.seconds")}
            {...register("seconds", { valueAsNumber: true })}
          >
            {minuteSecondOptions.map((value) => (
              <option key={`seconds-${value}`} value={value}>
                {value}
              </option>
            ))}
          </select>
          <span className="text-xs opacity-60">s</span>
        </label>
      </div>

      <div className="card-actions grid grid-cols-2 gap-2 pt-1">
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onClickCancel}
        >
          {t("timer.action.cancel")}
        </button>
        <button type="submit" className="btn btn-sm btn-primary">
          {t("timer.action.confirm")}
        </button>
      </div>
    </form>
  );
};
