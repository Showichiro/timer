import { useCallback, useEffect, useMemo, useRef } from "react";

/** Shared native audio controls; blocked playback must not interrupt a timer. */
export const useSound = (src: string, isMuted = false) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const isMutedRef = useRef(isMuted);
  isMutedRef.current = isMuted;

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch {
      // Audio element may not support pause in some test environments.
    }
  }, []);

  useEffect(() => {
    if (isMuted) {
      stop();
    }
  }, [isMuted, stop]);

  const play = useCallback(() => {
    if (isMutedRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    try {
      // Repeated actions should replay the click instead of waiting for it to end.
      audio.currentTime = 0;
      void audio.play()?.catch(() => {});
    } catch {
      // Audio may be unavailable or disallowed by the browser.
    }
  }, []);

  const control = useMemo(() => ({ play, stop }), [play, stop]);
  return {
    audio: <audio ref={audioRef} src={src} preload="auto" muted={isMuted} />,
    control,
  };
};
