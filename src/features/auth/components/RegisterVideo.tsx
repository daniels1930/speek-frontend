"use client";

import { useEffect, useRef } from "react";

// Background video for the register page. Some browsers ignore autoPlay
// (Safari low power mode, data saver), so it calls play() itself and
// retries on the first tap or click. The poster stays if it never plays.
export default function RegisterVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const tryPlay = () => {
      video.muted = true;
      video.play().catch(() => {});
    };

    tryPlay();
    window.addEventListener("pointerdown", tryPlay, { once: true });
    return () => window.removeEventListener("pointerdown", tryPlay);
  }, []);

  return (
    <video
      ref={videoRef}
      src="/videos/register-bg.mp4"
      poster="/images/register-poster.jpg"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      className="absolute inset-0 size-full object-cover saturate-50"
    />
  );
}
