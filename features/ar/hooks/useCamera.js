"use client";

import { useCallback, useEffect, useRef, useState } from "react";

async function enableContinuousFocus(track) {
  if (!track || typeof track.getCapabilities !== "function") return;
  try {
    const capabilities = track.getCapabilities();
    if (!capabilities.focusMode?.includes("continuous")) return;
    const advanced = [{ focusMode: "continuous" }];
    await track.applyConstraints({ advanced });
  } catch {
    return;
  }
}

export function useCamera() {
  const videoRef = useRef(null);
  const requestRef = useRef(0);
  const streamRef = useRef(null);
  const mountedRef = useRef(false);
  const [status, setStatus] = useState("idle");

  const releaseStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
  }, []);

  const start = useCallback(async () => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }

    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    releaseStream();
    setStatus("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      if (!mountedRef.current || requestId !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }
      streamRef.current = stream;
      void enableContinuousFocus(stream.getVideoTracks()[0]);
      setStatus("active");
    } catch (error) {
      if (!mountedRef.current || requestId !== requestRef.current) return;
      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" || name === "SecurityError") setStatus("denied");
      else if (name === "NotFoundError" || name === "OverconstrainedError")
        setStatus("no-camera");
      else setStatus("error");
    }
  }, [releaseStream]);

  const stop = useCallback(() => {
    requestRef.current += 1;
    releaseStream();
    setStatus("idle");
  }, [releaseStream]);

  useEffect(() => {
    if (status !== "active") return;
    const video = videoRef.current;
    const stream = streamRef.current;
    if (!video || !stream) return;
    video.srcObject = stream;
    void video.play().catch(() => undefined);
  }, [status]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current += 1;
      releaseStream();
    };
  }, [releaseStream]);

  return { videoRef, status, start, stop };
}
