import { useAtomValue } from "jotai";
import { useCallback, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { themeChange } from "theme-change";
import { isMutedAtom } from "./atoms/timerControlsAtom";
import { Header } from "./components/Header";
import { MainLayout } from "./components/MainLayout";
import TimerView from "./components/TimerView";
import { useClickSound } from "./hooks/useClickSound";
import useTimerList from "./hooks/useTimerList";
import { useTimeUpSound } from "./hooks/useTimeUpSound";
import "./i18n/configs";

function App() {
  const { t } = useTranslation();
  const { timerAtomList, insertTimer, removeTimer } = useTimerList();
  const isMuted = useAtomValue(isMutedAtom);

  useEffect(() => {
    themeChange(false);
  }, []);

  const {
    audio: clickSoundAudio,
    control: { play: playClick },
  } = useClickSound(isMuted);
  const {
    audio: timeupSoundAudio,
    control: { play: playTimeUpSound, unlock: unlockTimeUpSound },
  } = useTimeUpSound(isMuted);

  // Unlock the alarm element on every click gesture so async expiry playback
  // is not blocked by browser autoplay policy (separate <audio> elements).
  const playClickSound = useCallback(() => {
    unlockTimeUpSound();
    playClick();
  }, [playClick, unlockTimeUpSound]);

  return (
    <div className="min-h-dvh bg-base-200/40">
      {clickSoundAudio}
      {timeupSoundAudio}
      <Header addTimer={(type) => insertTimer({ type })} />
      <MainLayout>
        {timerAtomList.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-base-300 bg-base-100 p-8 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-base-content">
              {t("empty.title")}
            </h2>
            <p className="mt-2 max-w-md text-sm text-base-content/75">
              {t("empty.description")}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className="btn btn-primary min-h-11 px-4"
                onClick={() => insertTimer({ type: "countdown" })}
              >
                {t("header.menu.timer.countdown")}
              </button>
              <button
                type="button"
                className="btn btn-outline min-h-11 px-4"
                onClick={() => insertTimer({ type: "stopwatch" })}
              >
                {t("header.menu.timer.stopwatch")}
              </button>
            </div>
          </div>
        ) : (
          timerAtomList.map((timerAtom) => (
            <TimerView
              key={timerAtom.toString()}
              timerAtom={timerAtom}
              onClickDelete={() => removeTimer(timerAtom)}
              playClickSound={playClickSound}
              playTimeUpSound={playTimeUpSound}
            />
          ))
        )}
      </MainLayout>
    </div>
  );
}

export default App;
