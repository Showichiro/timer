import clickSound from "/clickSound.mp3";

import { useSound } from "./useSound";

export const useClickSound = (isMuted = false) => {
  return useSound(clickSound, isMuted);
};
