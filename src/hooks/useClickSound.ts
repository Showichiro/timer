import { useSound } from "./useSound";

const CLICK_SOUND_SRC = `${import.meta.env.BASE_URL}clickSound.mp3`;

export const useClickSound = (isMuted = false) => {
  return useSound(CLICK_SOUND_SRC, isMuted);
};
