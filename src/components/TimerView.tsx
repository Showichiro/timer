import { type PrimitiveAtom, useAtom } from "jotai";
import { focusAtom } from "jotai-optics";
import { type FC, useRef } from "react";
import type { Timer } from "../hooks/useTimerList";
import { CountDownTimer } from "./CountDownTimer";
import { StopWatch } from "./StopWatch";

const TimerView: FC<{
  timerAtom: PrimitiveAtom<Timer>;
  onClickDelete: () => void;
  playClickSound: () => void;
  playTimeUpSound: () => void;
}> = ({ timerAtom, onClickDelete, playClickSound, playTimeUpSound }) => {
  const timerTypeAtomRef = useRef(
    focusAtom(timerAtom, (optic) => optic.prop("type")),
  );
  const [timerType, setTimerType] = useAtom(timerTypeAtomRef.current);
  const titleAtomRef = useRef(
    focusAtom(timerAtom, (optic) => optic.prop("title")),
  );
  return timerType === "stopwatch" ? (
    <StopWatch
      titleAtom={titleAtomRef.current}
      onChangeType={setTimerType}
      onClickDelete={onClickDelete}
      playClickSound={playClickSound}
    />
  ) : (
    <CountDownTimer
      timerAtom={timerAtom}
      onChangeType={setTimerType}
      onClickDelete={onClickDelete}
      playClickSound={playClickSound}
      playTimeUpSound={playTimeUpSound}
    />
  );
};

export default TimerView;
