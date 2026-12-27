import { useAtom, useAtomValue, useSetAtom } from "jotai";
import { type FC, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  isMutedAtom,
  pauseAllSignalAtom,
  runningTimerCountAtom,
} from "../atoms/timerControlsAtom";
import type { TimerType } from "../hooks/useTimerList";

const extraThemes = [
  "cupcake",
  "bumblebee",
  "emerald",
  "corporate",
  "synthwave",
  "retro",
  "cyberpunk",
  "valentine",
  "halloween",
  "garden",
  "forest",
  "aqua",
  "lofi",
  "pastel",
  "fantasy",
  "wireframe",
  "black",
  "luxury",
  "dracula",
  "cmyk",
  "autumn",
  "business",
  "acid",
  "lemonade",
  "night",
  "coffee",
  "winter",
] as const;

export const Header: FC<{ addTimer: (type: TimerType) => void }> = ({
  addTimer,
}) => {
  const { t } = useTranslation();
  const [isMuted, setIsMuted] = useAtom(isMutedAtom);
  const runningCount = useAtomValue(runningTimerCountAtom);
  const setPauseAllSignal = useSetAtom(pauseAllSignalAtom);
  const themeDetailsRef = useRef<HTMLDetailsElement>(null);
  const themeSummaryRef = useRef<HTMLElement>(null);

  const closeThemeMenu = () => {
    if (themeDetailsRef.current) {
      themeDetailsRef.current.open = false;
    }
  };

  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      const details = themeDetailsRef.current;
      if (!details?.open) return;
      if (e.target instanceof Node && !details.contains(e.target)) {
        details.open = false;
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const details = themeDetailsRef.current;
      if (e.key === "Escape" && details?.open) {
        details.open = false;
        themeSummaryRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handlePauseAll = () => {
    if (runningCount === 0) return;
    setPauseAllSignal((prev) => prev + 1);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-base-300/60 bg-base-100/90 px-4 pt-[env(safe-area-inset-top)] backdrop-blur sm:px-6">
      <div className="navbar mx-auto min-h-14 max-w-3xl px-0">
        <div className="flex flex-1 items-center gap-2">
          <h1 className="whitespace-nowrap text-xl font-bold tracking-tight">
            {t("title")}
          </h1>
          {runningCount > 0 && (
            <output
              className="badge badge-primary badge-sm font-mono tabular-nums"
              aria-label={t("header.runningCount", { count: runningCount })}
            >
              {runningCount}
            </output>
          )}
        </div>

        <div className="flex flex-none items-center gap-2">
          {runningCount > 0 && (
            <button
              type="button"
              className="btn btn-circle btn-ghost h-11 w-11 min-h-11 text-warning focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              onClick={handlePauseAll}
              aria-label={t("header.action.pauseAll")}
              title={t("header.action.pauseAll")}
            >
              <svg
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            </button>
          )}

          <button
            type="button"
            className={`btn btn-circle h-11 w-11 min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              isMuted ? "btn-warning" : "btn-ghost"
            }`}
            onClick={() => setIsMuted((prev) => !prev)}
            aria-pressed={isMuted}
            aria-label={
              isMuted ? t("header.action.unmute") : t("header.action.mute")
            }
            title={
              isMuted ? t("header.action.unmute") : t("header.action.mute")
            }
          >
            {isMuted ? (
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
                  d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707A1 1 0 0112 5v14a1 1 0 01-1.707.707L5.586 15z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17 14l4-4m0 4l-4-4"
                />
              </svg>
            ) : (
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
                  d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707A1 1 0 0112 5v14a1 1 0 01-1.707.707L5.586 15z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15.536 8.464a5 5 0 010 7.072"
                />
              </svg>
            )}
          </button>

          <details ref={themeDetailsRef} className="timer-theme relative">
            <summary
              ref={themeSummaryRef}
              className="btn btn-circle btn-ghost h-11 w-11 min-h-11 list-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden after:hidden"
              aria-label={t("header.menu.theme")}
              title={t("header.menu.theme")}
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
                  d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                />
              </svg>
            </summary>
            <ul className="menu absolute right-0 top-full z-30 mt-2 max-h-[calc(100dvh-6rem)] w-48 flex-nowrap overflow-y-auto rounded-box border border-base-300 bg-base-100 p-2 shadow-lg">
              <li data-theme="light">
                <button
                  type="button"
                  data-set-theme="light"
                  data-act-class="ACTIVECLASS"
                  onClick={closeThemeMenu}
                  className="min-h-11 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {t("header.menu.theme.light")}
                </button>
              </li>
              <li data-theme="dark">
                <button
                  type="button"
                  data-set-theme="dark"
                  data-act-class="ACTIVECLASS"
                  onClick={closeThemeMenu}
                  className="min-h-11 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  {t("header.menu.theme.dark")}
                </button>
              </li>
              <li className="my-1 border-t border-base-300" />
              {extraThemes.map((val) => (
                <li data-theme={val} key={`theme-${val}`}>
                  <button
                    type="button"
                    data-set-theme={val}
                    data-act-class="ACTIVECLASS"
                    onClick={closeThemeMenu}
                    className="min-h-11 items-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {val}
                  </button>
                </li>
              ))}
            </ul>
          </details>

          <button
            type="button"
            className="timer-add btn btn-circle btn-primary h-11 w-11 min-h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            onClick={() => addTimer("countdown")}
            aria-label={t("header.menu.timer.title")}
            title={t("header.menu.timer.title")}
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
                d="M12 5v14m7-7H5"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};
