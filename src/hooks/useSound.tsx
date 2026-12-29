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

  /**
   * Prime this media element during a user gesture so a later async `play()`
   * (e.g. countdown onExpire) is allowed under browser autoplay policy.
   * Playback is immediately paused and kept silent.
   */
  const unlock = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const restoreMuted = () => {
      audio.muted = isMutedRef.current;
    };
    try {
      audio.muted = true;
      const playResult = audio.play();
      if (playResult !== undefined) {
        void playResult
          .then(() => {
            audio.pause();
            try {
              audio.currentTime = 0;
            } catch {
              // Ignore if the element is not seekable yet.
            }
            restoreMuted();
          })
          .catch(() => {
            restoreMuted();
          });
      } else {
        restoreMuted();
      }
    } catch {
      restoreMuted();
    }
  }, []);

  const play = useCallback(() => {
    if (isMutedRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    try {
      audio.muted = false;
      // Repeated actions should replay instead of waiting for the clip to end.
      // Seeking can throw before the resource is ready; still attempt play().
      try {
        audio.currentTime = 0;
      } catch {
        // Ignore seek errors from unloaded media.
      }
      void audio.play()?.catch(() => {});
    } catch {
      // Audio may be unavailable or disallowed by the browser.
    }
  }, []);

  const control = useMemo(
    () => ({ play, stop, unlock }),
    [play, stop, unlock],
  );
  return {
    // biome-ignore lint/a11y/useMediaCaption: Click and alarm effects contain no speech; timer status is displayed visually.
    audio: <audio ref={audioRef} src={src} preload="auto" muted={isMuted} />,
    control,
  };
};
