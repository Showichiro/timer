import { type PrimitiveAtom, useAtomValue } from "jotai";
import { useAtomCallback } from "jotai/utils";
import { type FC, useCallback } from "react";

type TitleProps = {
  titleAtom: PrimitiveAtom<string>;
};

const Title: FC<TitleProps> = ({ titleAtom }) => {
  const value = useAtomValue(titleAtom);
  const changeValue = useAtomCallback(
    useCallback(
      (_get, set, value: string) => {
        set(titleAtom, value);
      },
      [titleAtom],
    ),
  );
  return (
    <input
      className="input input-ghost timer-title h-10 min-w-0 w-full flex-1 px-2 text-lg font-bold tracking-tight hover:bg-base-200/70 focus:input-primary focus:bg-base-100 sm:text-xl truncate"
      type="text"
      value={value}
      onChange={(e) => changeValue(e.target.value)}
      aria-label="timer name"
    />
  );
};

export default Title;
