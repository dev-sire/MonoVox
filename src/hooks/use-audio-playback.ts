"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";

/**
 * Module-level singleton so only one audio source plays at a time
 * across the entire app (voices page, create form, recorder, etc.).
 */
type ActivePlayback = {
  id: string;
  audio: HTMLAudioElement;
  stop: () => void;
};

let activePlayback: ActivePlayback | null = null;

function stopActivePlayback() {
  if (!activePlayback) return;
  const { audio, stop } = activePlayback;
  activePlayback = null;
  audio.pause();
  audio.currentTime = 0;
  stop();
}

export function useAudioPlayback(src: string | File | null) {
  const instanceId = useId();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const cleanupAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.removeAttribute("src");
      audioRef.current.load();
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }, []);

  // Tear down this instance's audio when src changes or component unmounts
  useEffect(() => {
    return () => {
      if (activePlayback?.id === instanceId) {
        activePlayback = null;
      }
      cleanupAudio();
      setIsPlaying(false);
      setIsLoading(false);
    };
  }, [src, instanceId, cleanupAudio]);

  const togglePlay = useCallback(() => {
    if (!src) return;

    // If this instance is already playing, pause it
    if (isPlaying && audioRef.current) {
      if (activePlayback?.id === instanceId) {
        activePlayback = null;
      }
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    // Stop whatever else is currently playing
    stopActivePlayback();

    // (Re)create audio element if needed
    if (!audioRef.current) {
      const url =
        src instanceof File
          ? (objectUrlRef.current = URL.createObjectURL(src))
          : src;
      const audio = new Audio(url);
      audioRef.current = audio;

      audio.addEventListener("ended", () => {
        if (activePlayback?.id === instanceId) {
          activePlayback = null;
        }
        setIsPlaying(false);
      });

      audio.addEventListener(
        "canplaythrough",
        () => setIsLoading(false),
        { once: true },
      );
    }

    const audio = audioRef.current;
    setIsLoading(true);

    audio
      .play()
      .then(() => {
        activePlayback = {
          id: instanceId,
          audio,
          stop: () => {
            setIsPlaying(false);
            setIsLoading(false);
          },
        };
        setIsPlaying(true);
        setIsLoading(false);
      })
      .catch(() => {
        // Autoplay blocked or other playback error
        setIsPlaying(false);
        setIsLoading(false);
      });
  }, [src, isPlaying, instanceId]);

  return { isPlaying, isLoading, togglePlay };
}