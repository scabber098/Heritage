"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { getAudioSrc } from "@/lib/audio";

const AudioCtx = createContext(null);

export function AudioProvider({ children }) {
  const elRef = useRef(null);
  const idRef = useRef(null);
  const rateRef = useRef(1);
  const volumeRef = useRef(1);

  const [currentId, setCurrentId] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [rate, setRateState] = useState(1);
  const [failed, setFailed] = useState(() => new Set());

  const markFailed = useCallback((id) => {
    if (!id) return;
    setFailed((prev) => new Set(prev).add(id));
    setPlaying(false);
    setLoading(false);
  }, []);

  useEffect(() => {
    const el = new Audio();
    el.preload = "none";
    elRef.current = el;

    const onTime = () => setCurrent(el.currentTime);
    const onMeta = () => {
      setDuration(Number.isFinite(el.duration) ? el.duration : 0);
      setCurrent(el.currentTime);
    };
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onEnded = () => {
      setPlaying(false);
      setCurrent(el.duration || 0);
    };
    const onWaiting = () => setLoading(true);
    const onReady = () => setLoading(false);
    const onError = () => markFailed(idRef.current);

    el.addEventListener("timeupdate", onTime);
    el.addEventListener("loadedmetadata", onMeta);
    el.addEventListener("durationchange", onMeta);
    el.addEventListener("play", onPlay);
    el.addEventListener("pause", onPause);
    el.addEventListener("ended", onEnded);
    el.addEventListener("waiting", onWaiting);
    el.addEventListener("canplay", onReady);
    el.addEventListener("playing", onReady);
    el.addEventListener("error", onError);

    return () => {
      el.pause();
      el.removeEventListener("timeupdate", onTime);
      el.removeEventListener("loadedmetadata", onMeta);
      el.removeEventListener("durationchange", onMeta);
      el.removeEventListener("play", onPlay);
      el.removeEventListener("pause", onPause);
      el.removeEventListener("ended", onEnded);
      el.removeEventListener("waiting", onWaiting);
      el.removeEventListener("canplay", onReady);
      el.removeEventListener("playing", onReady);
      el.removeEventListener("error", onError);
      el.removeAttribute("src");
      el.load();
      elRef.current = null;
    };
  }, [markFailed]);

  const toggle = useCallback(
    (id) => {
      const el = elRef.current;
      const src = getAudioSrc(id);
      if (!el) return;
      if (!src) {
        markFailed(id);
        return;
      }

      if (idRef.current !== id) {
        el.pause();
        idRef.current = id;
        setCurrentId(id);
        setCurrent(0);
        setDuration(0);
        setLoading(true);
        el.src = src;
        el.defaultPlaybackRate = rateRef.current;
        el.playbackRate = rateRef.current;
        el.volume = volumeRef.current;
        el.load();
      } else if (!el.paused) {
        el.pause();
        return;
      }

      el.play().catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          setPlaying(false);
          setLoading(false);
          return;
        }
        markFailed(idRef.current);
      });
    },
    [markFailed],
  );

  const seek = useCallback((seconds) => {
    const el = elRef.current;
    if (!el || !idRef.current) return;
    el.currentTime = seconds;
    setCurrent(seconds);
  }, []);

  const setVolume = useCallback((value) => {
    const clamped = Math.min(1, Math.max(0, value));
    volumeRef.current = clamped;
    setVolumeState(clamped);
    if (elRef.current) elRef.current.volume = clamped;
  }, []);

  const setRate = useCallback((value) => {
    rateRef.current = value;
    setRateState(value);
    if (elRef.current) {
      elRef.current.defaultPlaybackRate = value;
      elRef.current.playbackRate = value;
    }
  }, []);

  const value = useMemo(
    () => ({
      currentId,
      playing,
      loading,
      current,
      duration,
      volume,
      rate,
      failed,
      toggle,
      seek,
      setVolume,
      setRate,
    }),
    [
      currentId,
      playing,
      loading,
      current,
      duration,
      volume,
      rate,
      failed,
      toggle,
      seek,
      setVolume,
      setRate,
    ],
  );

  return <AudioCtx.Provider value={value}>{children}</AudioCtx.Provider>;
}

export function useAudio() {
  const ctx = useContext(AudioCtx);
  if (!ctx) throw new Error("useAudio must be used within AudioProvider");
  return ctx;
}

export function useTrack(id) {
  const audio = useAudio();
  const active = audio.currentId === id;
  const available = getAudioSrc(id) !== null;
  const state = {
    available,
    active,
    playing: active && audio.playing,
    loading: active && audio.loading,
    failed: !available || audio.failed.has(id),
    current: active ? audio.current : 0,
    duration: active ? audio.duration : 0,
    volume: audio.volume,
    rate: audio.rate,
  };
  return {
    ...state,
    toggle: () => audio.toggle(id),
    seek: audio.seek,
    setVolume: audio.setVolume,
    setRate: audio.setRate,
  };
}
