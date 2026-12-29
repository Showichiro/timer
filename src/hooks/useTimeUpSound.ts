import { useSound } from "./useSound";

const TIME_UP_SOUND_SRC = `${import.meta.env.BASE_URL}timeUpSound.mp3`;

export const useTimeUpSound = (isMuted = false) => {
  return useSound(TIME_UP_SOUND_SRC, isMuted);
};
