"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { weddingConfig } from "@/config/weddingConfig";

type Phase = "locked" | "revealing" | "open";

const BALLOON_SPARKLES = [
  { left: "8%", top: "62%", size: 3, delay: "0ms", drift: "-10px" },
  { left: "16%", top: "48%", size: 4, delay: "40ms", drift: "8px" },
  { left: "24%", top: "70%", size: 3, delay: "70ms", drift: "-6px" },
  { left: "31%", top: "38%", size: 5, delay: "20ms", drift: "12px" },
  { left: "38%", top: "58%", size: 3, delay: "55ms", drift: "-14px" },
  { left: "45%", top: "44%", size: 4, delay: "35ms", drift: "6px" },
  { left: "52%", top: "66%", size: 3, delay: "65ms", drift: "-8px" },
  { left: "58%", top: "36%", size: 5, delay: "15ms", drift: "10px" },
  { left: "64%", top: "54%", size: 3, delay: "75ms", drift: "-12px" },
  { left: "71%", top: "42%", size: 4, delay: "25ms", drift: "7px" },
  { left: "78%", top: "64%", size: 3, delay: "50ms", drift: "-5px" },
  { left: "86%", top: "50%", size: 4, delay: "45ms", drift: "9px" },
  { left: "12%", top: "32%", size: 3, delay: "80ms", drift: "-9px" },
  { left: "28%", top: "28%", size: 4, delay: "60ms", drift: "11px" },
  { left: "48%", top: "24%", size: 3, delay: "10ms", drift: "-7px" },
  { left: "67%", top: "30%", size: 4, delay: "30ms", drift: "5px" },
  { left: "82%", top: "26%", size: 3, delay: "85ms", drift: "-11px" },
  { left: "41%", top: "74%", size: 3, delay: "40ms", drift: "4px" },
] as const;

function silenceVideo(video: HTMLVideoElement | null) {
  if (!video) return;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = false;
  video.playsInline = true;
  video.setAttribute("playsinline", "true");
  video.setAttribute("webkit-playsinline", "true");
  video.setAttribute("disablepictureinpicture", "true");
  video.removeAttribute("loop");
  video.controls = false;
  video.preload = "auto";
}

export function OpeningGate({
  phase,
  onUnlock,
  onOpen,
}: {
  phase: Phase;
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const FADE_MS = weddingConfig.opening.crossfadeMs;
  const LEAD_S = FADE_MS / 1000;
  const PLAYBACK_RATE = weddingConfig.opening.playbackRate;
  const reduce = useReducedMotion() === true;
  const videoRef = useRef<HTMLVideoElement>(null);
  const hasStartedPlayRef = useRef(false);
  const hasStartedFadeRef = useRef(false);
  const openedRef = useRef(false);
  const videoHasStartedRef = useRef(false);
  const fadeTimerRef = useRef<number | null>(null);
  const namesFadeTimerRef = useRef<number | null>(null);
  const sparkleTimerRef = useRef<number | null>(null);

  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isOpeningDone, setIsOpeningDone] = useState(false);
  const [coverVisible, setCoverVisible] = useState(true);
  const [overlayOpacity, setOverlayOpacity] = useState(1);
  const [namesFading, setNamesFading] = useState(false);
  const [namesGone, setNamesGone] = useState(false);
  const [sparkleBurst, setSparkleBurst] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    silenceVideo(video);
    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      if (namesFadeTimerRef.current !== null) {
        window.clearTimeout(namesFadeTimerRef.current);
        namesFadeTimerRef.current = null;
      }
      if (sparkleTimerRef.current !== null) {
        window.clearTimeout(sparkleTimerRef.current);
        sparkleTimerRef.current = null;
      }
    };
  }, []);

  function finishOpening() {
    if (openedRef.current) return;
    openedRef.current = true;
    setIsOpeningDone(true);
    onOpen();
  }

  function beginHeroDissolve() {
    if (hasStartedFadeRef.current || isOpeningDone) return;
    hasStartedFadeRef.current = true;
    setIsFadingOut(true);
    onOpen();

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setOverlayOpacity(0);
      });
    });

    if (fadeTimerRef.current !== null) window.clearTimeout(fadeTimerRef.current);
    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      const video = videoRef.current;
      if (video) {
        try {
          video.pause();
        } catch {
          // Ignore.
        }
      }
      finishOpening();
    }, FADE_MS + 50);
  }

  function revealVideoIfReady() {
    const video = videoRef.current;
    if (!video || !videoHasStartedRef.current) return;
    if (video.currentTime > 0.05) {
      setCoverVisible(false);
    }
  }

  function onPlaying() {
    videoHasStartedRef.current = true;
    revealVideoIfReady();
  }

  function onTimeUpdate() {
    revealVideoIfReady();
    if (hasStartedFadeRef.current || !hasStartedPlayRef.current) return;
    const video = videoRef.current;
    if (!video || !(video.duration > 0)) return;
    if (video.currentTime >= video.duration - LEAD_S) {
      beginHeroDissolve();
    }
  }

  function onEnded() {
    if (!hasStartedFadeRef.current) beginHeroDissolve();
  }

  function tap() {
    if (hasStartedPlayRef.current) return;
    if (phase !== "locked") return;
    hasStartedPlayRef.current = true;
    onUnlock();
    setNamesFading(true);
    if (namesFadeTimerRef.current !== null) {
      window.clearTimeout(namesFadeTimerRef.current);
    }
    namesFadeTimerRef.current = window.setTimeout(() => {
      namesFadeTimerRef.current = null;
      setNamesGone(true);
    }, reduce ? 0 : 700);

    if (!reduce) {
      setSparkleBurst(true);
      if (sparkleTimerRef.current !== null) {
        window.clearTimeout(sparkleTimerRef.current);
      }
      sparkleTimerRef.current = window.setTimeout(() => {
        sparkleTimerRef.current = null;
        setSparkleBurst(false);
      }, 900);
    }

    if (reduce) {
      onOpen();
      finishOpening();
      return;
    }

    const video = videoRef.current;
    if (!video) {
      beginHeroDissolve();
      return;
    }
    silenceVideo(video);
    try {
      video.currentTime = 0;
      video.playbackRate = PLAYBACK_RATE;
    } catch {
      // Ignore seek / rate before metadata.
    }
    void video.play().catch(() => {
      beginHeroDissolve();
    });
  }

  if (phase === "open" && isOpeningDone) return null;
  if (isOpeningDone && phase !== "locked") return null;

  const locked = phase === "locked" && !hasStartedPlayRef.current;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-50 mx-auto flex h-[100dvh] w-full max-w-[480px] items-center justify-center overflow-hidden bg-[#F4E6D4] opacity-100"
      style={{
        opacity: overlayOpacity,
        transition: isFadingOut ? `opacity ${FADE_MS}ms ease-out` : "none",
        backgroundColor: "#F4E6D4",
      }}
    >
      {locked ? (
        <button
          type="button"
          className="pointer-events-auto absolute inset-0 z-[62] cursor-pointer bg-transparent"
          aria-label="Tap to Open"
          onClick={tap}
        />
      ) : null}

      <div className="relative aspect-[9/16] h-full max-h-[100dvh] w-auto max-w-full">
        <div
          className="absolute inset-0 flex items-center justify-center"
        >
          <div
            className="relative w-full"
            style={{ aspectRatio: "832 / 1248" }}
          >
            {!isOpeningDone ? (
              <video
                ref={videoRef}
                src={weddingConfig.assets.envelopeOpen}
                poster="/images/opening.png"
                muted
                playsInline
                preload="auto"
                controls={false}
                loop={false}
                disablePictureInPicture
                className="envelope-video pointer-events-none absolute inset-0 z-[5] h-full w-full object-contain object-center opacity-100"
                onPlaying={onPlaying}
                onTimeUpdate={onTimeUpdate}
                onEnded={onEnded}
                aria-hidden
              />
            ) : null}

            {coverVisible && !isOpeningDone ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={weddingConfig.assets.opening}
                alt=""
                className="pointer-events-none absolute inset-0 z-[60] h-full w-full object-contain opacity-100"
              />
            ) : null}

            {sparkleBurst && !isOpeningDone ? (
              <div className="balloon-sparkle-burst" aria-hidden>
                <div className="balloon-sparkle-shimmer" />
                {BALLOON_SPARKLES.map((sparkle, index) => (
                  <span
                    key={index}
                    className="balloon-sparkle"
                    style={
                      {
                        left: sparkle.left,
                        top: sparkle.top,
                        width: sparkle.size,
                        height: sparkle.size,
                        animationDelay: sparkle.delay,
                        "--sparkle-drift": sparkle.drift,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            ) : null}

            {!namesGone && !isOpeningDone ? (
              <>
                <span
                  className="font-script pointer-events-none m-0 leading-none"
                  style={{
                    position: "absolute",
                    top: "33.5%",
                    left: "34%",
                    transform: namesFading
                      ? "translate(-50%, calc(-50% - 18px))"
                      : "translate(-50%, -50%)",
                    color: "#FFF5DC",
                    fontSize: "clamp(28px, 8.4vw, 42px)",
                    textShadow:
                      "0 0 14px rgba(255, 214, 150, 0.95), 0 2px 10px rgba(90, 32, 18, 0.45)",
                    zIndex: 64,
                    opacity: namesFading ? 0 : 1,
                    filter: namesFading ? "blur(6px)" : "blur(0px)",
                    transition:
                      "opacity 700ms ease-out, transform 700ms ease-out, filter 700ms ease-out",
                  }}
                >
                  {weddingConfig.groomName}
                </span>
                <span
                  className="font-script pointer-events-none m-0 leading-none"
                  style={{
                    position: "absolute",
                    top: "33.5%",
                    left: "66%",
                    transform: namesFading
                      ? "translate(-50%, calc(-50% - 18px))"
                      : "translate(-50%, -50%)",
                    color: "#FFF5DC",
                    fontSize: "clamp(28px, 8.4vw, 42px)",
                    textShadow:
                      "0 0 14px rgba(255, 214, 150, 0.95), 0 2px 10px rgba(90, 32, 18, 0.45)",
                    zIndex: 64,
                    opacity: namesFading ? 0 : 1,
                    filter: namesFading ? "blur(6px)" : "blur(0px)",
                    transition:
                      "opacity 700ms ease-out, transform 700ms ease-out, filter 700ms ease-out",
                  }}
                >
                  {weddingConfig.brideName}
                </span>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
