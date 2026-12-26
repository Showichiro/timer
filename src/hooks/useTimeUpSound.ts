import timeUpSound from "/timeUpSound.mp3";
import { useSound } from "./useSound";

export const useTimeUpSound = (isMuted = false) => {
  return useSound(timeUpSound, isMuted);
};
