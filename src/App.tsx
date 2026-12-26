import { useAtomValue } from "jotai";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { themeChange } from "theme-change";
import { isMutedAtom } from "./atoms/timerControlsAtom";
import { Header } from "./components/Header";
import { MainLayout } from "./components/MainLayout";
import { SiteTour } from "./components/SiteTour";
import TimerView from "./components/TimerView";
import { useClickSound } from "./hooks/useClickSound";
import { useIsFirst } from "./hooks/useIsFirst";
import useTimerList from "./hooks/useTimerList";
import { useTimeUpSound } from "./hooks/useTimeUpSound";
import "./i18n/configs";

function App() {
  const { t } = useTranslation();
  const { timerAtomList, insertTimer, removeTimer } = useTimerList();
  const isFirst = useIsFirst();
  const isMuted = useAtomValue(isMutedAtom);

  useEffect(() => {
    themeChange(false);
  }, []);

  const {
    audio: clickSoundAudio,
    control: { play: playClickSound },
  } = useClickSound(isMuted);
  const {
    audio: timeupSoundAudio,
    control: { play: playTimeUpSound },
  } = useTimeUpSound(isMuted);

  return (
    <div className="min-h-dvh bg-base-200/40">
      {clickSoundAudio}
      {timeupSoundAudio}
      <Header addTimer={(type) => insertTimer({ type })} />
      {isFirst && timerAtomList.length !== 0 && <SiteTour />}
      <MainLayout>
        {timerAtomList.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-base-300 bg-base-100 p-10 text-center shadow-sm">
            <h2 className="text-lg font-bold text-base-content">
              {t("empty.title")}
            </h2>
            <p className="mt-2 max-w-md text-sm text-base-content/70">
              {t("empty.description")}
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => insertTimer({ type: "countdown" })}
              >
                {t("header.menu.timer.countdown")}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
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
