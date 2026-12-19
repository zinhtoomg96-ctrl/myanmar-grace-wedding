"use client";

import { MapPin } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type FormEvent } from "react";
import { HeroScene } from "@/components/hero-scene";
import { OpeningGate } from "@/components/opening-gate";
import { weddingConfig } from "@/config/weddingConfig";
import { copy, type Language } from "@/lib/copy";

const inkEase = [0.22, 1, 0.36, 1] as const;
const REVEAL_DURATION = 0.7;
const REVEAL_Y = 24;
const STAGGER = 0.1;
const VENUE_STAGGER = 0.15;
const VENUE_REVEAL_Y = 20;
const CARD_REVEAL = {
  duration: 0.85,
  ease: "easeOut" as const,
};

const COUNTDOWN_UNITS = [
  { key: "days", left: "19.2%" },
  { key: "hours", left: "39.7%" },
  { key: "minutes", left: "60.3%" },
  { key: "seconds", left: "80.8%" },
] as const;

function face(language: Language) {
  if (language === "my") return "font-padauk";
  if (language === "ja") return "font-mincho";
  return "font-display";
}

function accompanyingCount(value: string) {
  return value
    .split(/,|၊|&|နှင့်|\n/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0).length;
}

function staggerParent(reduce: boolean, stagger = STAGGER) {
  return {
    hidden: {},
    visible: {
      transition: reduce
        ? { duration: 0 }
        : { staggerChildren: stagger, delayChildren: 0.06 },
    },
  };
}

function cardReveal(reduce: boolean) {
  return {
    initial: reduce ? false : { opacity: 0, y: 32, scale: 0.97 },
    whileInView: { opacity: 1, y: 0, scale: 1 },
    viewport: { once: true, amount: 0.18 },
    transition: reduce ? { duration: 0 } : CARD_REVEAL,
  } as const;
}

function fadeUp(reduce: boolean) {
  return {
    hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: REVEAL_Y },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : REVEAL_DURATION, ease: inkEase },
    },
  };
}

function rsvpRowReveal(reduce: boolean, order = 0) {
  return {
    initial: reduce ? false : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.05 },
    transition: reduce
      ? { duration: 0 }
      : {
          duration: 0.85,
          delay: order * 0.065,
          ease: inkEase,
        },
  } as const;
}

function venueLine(reduce: boolean, order = 0) {
  return {
    hidden: reduce ? { opacity: 1, y: 0 } : { opacity: 0, y: VENUE_REVEAL_Y },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduce ? 0 : REVEAL_DURATION,
        delay: reduce ? 0 : order * VENUE_STAGGER,
        ease: inkEase,
      },
    },
  };
}

function useCountdown(target: string) {
  const [parts, setParts] = useState<[number, number, number, number] | null>(
    null,
  );

  useEffect(() => {
    const tick = () => {
      const distance = Math.max(0, new Date(target).getTime() - Date.now());
      const days = Math.floor(distance / 86400000);
      const hours = Math.floor((distance % 86400000) / 3600000);
      const minutes = Math.floor((distance % 3600000) / 60000);
      const seconds = Math.floor((distance % 60000) / 1000);
      setParts([days, hours, minutes, seconds]);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  return parts;
}

function SectionFeathers() {
  return (
    <>
      <div className="section-feather section-feather-top" aria-hidden />
      <div className="section-feather section-feather-bottom" aria-hidden />
    </>
  );
}

function RsvpFiligree() {
  const corner = weddingConfig.assets.filigreeCorner;
  const lotus = weddingConfig.assets.filigreeLotus;
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-3xl" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={corner} alt="" className="absolute left-2 top-2 h-[4.4rem] w-[4.4rem] object-contain" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={corner}
        alt=""
        className="absolute right-2 top-2 h-[4.4rem] w-[4.4rem] object-contain"
        style={{ transform: "scaleX(-1)" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={corner}
        alt=""
        className="absolute bottom-2 left-2 h-[4.4rem] w-[4.4rem] object-contain"
        style={{ transform: "scaleY(-1)" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={corner}
        alt=""
        className="absolute bottom-2 right-2 h-[4.4rem] w-[4.4rem] object-contain"
        style={{ transform: "scale(-1)" }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={lotus}
        alt=""
        className="absolute left-1/2 top-3 h-8 w-[68%] -translate-x-1/2 object-contain"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={lotus}
        alt=""
        className="absolute bottom-3 left-1/2 h-8 w-[68%] -translate-x-1/2 object-contain"
      />
    </div>
  );
}

export function InvitationScroll({
  language,
  phase,
  onUnlock,
  onOpen,
}: {
  language: Language;
  phase: "locked" | "revealing" | "open";
  onUnlock: () => void;
  onOpen: () => void;
}) {
  const text = copy[language];
  const script = face(language);
  const parts = useCountdown(weddingConfig.event.weddingAt);
  const reduce = useReducedMotion() === true;
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [deadlineClosed, setDeadlineClosed] = useState(false);
  const [company, setCompany] = useState("");
  const [hasChildren, setHasChildren] = useState(false);
  const [childDetails, setChildDetails] = useState("");
  const formalLines = text.formal.split("\n");
  const guestTotal = 1 + accompanyingCount(company);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(
        weddingConfig.rsvp.localStorageKey,
      );
      if (stored === "duplicate") setIsDuplicate(true);
      else if (stored === "success") setIsSubmitted(true);
    } catch {
      // Private browsing can block storage.
    }
    setDeadlineClosed(
      Date.now() > new Date(weddingConfig.event.rsvpDeadlineAt).getTime(),
    );
  }, []);

  function onReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    if (!name) return;
    const payload = {
      name,
      phone: String(data.get("phone") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      attendance: String(data.get("attendance") ?? ""),
      side: String(data.get("side") ?? ""),
      accompanyingGuests: company.trim(),
      totalGuests: guestTotal,
      hasChildren: hasChildren ? "yes" : "no",
      childDetails: hasChildren ? childDetails.trim() : "",
      dietary: String(data.get("diet") ?? "").trim(),
      wishes: String(data.get("wishes") ?? "").trim(),
      at: new Date().toISOString(),
    };
    try {
      const existing = window.localStorage.getItem(
        weddingConfig.rsvp.localStorageKey,
      );
      if (existing === "success") {
        setIsDuplicate(true);
        return;
      }
      window.localStorage.setItem(
        weddingConfig.rsvp.localStorageKey,
        "success",
      );
      const wishesRaw = window.localStorage.getItem(
        weddingConfig.rsvp.wishesStorageKey,
      );
      const wishes = wishesRaw ? (JSON.parse(wishesRaw) as unknown[]) : [];
      wishes.push(payload);
      window.localStorage.setItem(
        weddingConfig.rsvp.wishesStorageKey,
        JSON.stringify(wishes),
      );
    } catch {
      // Ignore storage failures and still thank the guest.
    }
    setIsSubmitted(true);
  }

  return (
    <article className="relative z-10 mx-auto w-full max-w-[480px] overflow-x-clip bg-[#F8F1E5] text-[#6e1d2a] shadow-[0_0_40px_rgba(110,29,42,0.12)]">
      <section
        className="relative mx-auto flex h-[100dvh] w-full max-w-[480px] items-center justify-center overflow-hidden bg-[#F8F1E5]"
        aria-label={`${weddingConfig.groomName} & ${weddingConfig.brideName}`}
        id="intro"
      >
        <div
          className="relative max-h-[100dvh] w-full"
          style={{
            aspectRatio: "832 / 1248",
            height: "min(100dvh, calc(min(100vw, 480px) * 1248 / 832))",
            width: "min(100%, calc(100dvh * 832 / 1248))",
          }}
        >
          <HeroScene
            languageDate={
              language === "my"
                ? "၂၀၂၇ ခုနှစ်၊ မတ်လ ၂၁ ရက် ၊ တိုကျို"
                : weddingConfig.event.heroDateLine[language]
            }
          />
          <button
            type="button"
            className={`border border-[#b08948]/60 bg-[#FFF8E7]/88 px-4 py-1 text-[0.72rem] leading-none text-[#6E1D2A] shadow-sm backdrop-blur-sm rounded-full ${script}`}
            style={{
              position: "absolute",
              bottom: "5.2%",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 30,
              opacity: phase === "open" ? 1 : 0,
              pointerEvents: phase === "open" ? "auto" : "none",
              transition: "opacity 400ms ease-out",
            }}
            onClick={() => {
              document
                .getElementById("invitation")
                ?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            {language === "my" ? "ဖိတ်ကြားလွှာကို ဖွင့်ပါ ⌄" : text.openInvite}
          </button>
        </div>
        <OpeningGate phase={phase} onUnlock={onUnlock} onOpen={onOpen} />
      </section>

      <motion.div
        inert={phase !== "open"}
        initial={reduce ? false : { opacity: 0 }}
        animate={phase === "open" ? { opacity: 1 } : { opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.8, delay: reduce ? 0 : 0.12 }}
      >
        <section
          id="invitation"
          className="relative mx-auto min-h-[100dvh] w-full overflow-hidden bg-[#F8F1E5] px-3 py-5"
        >
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-[#F8F1E5] to-transparent"
            aria-hidden
          />
          <motion.div
            className="relative min-h-[calc(100dvh-2.5rem)] w-full overflow-hidden rounded-[1.6rem]"
            {...cardReveal(reduce)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={weddingConfig.assets.invitation}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <motion.div
              key={`invitation-${language}`}
              className="relative z-10 mx-auto flex min-h-[calc(100dvh-2.5rem)] w-full flex-col items-center justify-center px-[14%] py-[16%] text-center"
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.18 }}
              variants={staggerParent(reduce)}
            >
              <motion.h2
                variants={fadeUp(reduce)}
                className={`mb-4 text-[1.2rem] leading-relaxed text-[#F5D78E] ${script}`}
              >
                {text.formalTitle}
              </motion.h2>
              {formalLines.map((line, index) => (
                <motion.p
                  key={`${language}-formal-${index}`}
                  variants={fadeUp(reduce)}
                  className={`text-[0.92rem] leading-loose text-[#FFF8E7] ${script} ${
                    line.trim() === "" ? "h-3" : ""
                  }`}
                >
                  {line.trim() === "" ? "\u00a0" : line}
                </motion.p>
              ))}
              <motion.p
                variants={fadeUp(reduce)}
                className="font-script mt-5 text-3xl text-[#F5D78E]"
              >
                {weddingConfig.groomName} & {weddingConfig.brideName}
              </motion.p>
            </motion.div>
          </motion.div>
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-[#F8F1E5] to-transparent"
            aria-hidden
          />
        </section>

        <section
          id="venue"
          className="relative mx-auto min-h-[100dvh] w-full overflow-hidden bg-[#F8F1E5]"
        >
          <SectionFeathers />
          <div className="relative z-10 flex min-h-[100dvh] flex-col">
            <motion.div
              className="relative mx-3 mt-4 h-[42dvh] w-[calc(100%-1.5rem)] overflow-hidden rounded-[1.4rem]"
              initial={reduce ? false : { opacity: 0, y: 32, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.28 }}
              transition={
                reduce ? { duration: 0 } : { duration: 0.85, ease: "easeOut" }
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={weddingConfig.assets.venue}
                alt=""
                className="h-full w-full object-cover object-center"
              />
              <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#F8F1E5]/80 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#F8F1E5] to-transparent" />
            </motion.div>

            <motion.div
              key={`venue-${language}`}
              className="flex flex-1 flex-col px-6 pb-10 pt-4"
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, amount: 0.16 }}
            >
              <motion.div variants={venueLine(reduce, 0)} className="mb-3 text-center">
                <h2 className={`text-xl text-[#6E1D2A] ${script}`}>
                  {text.venueTitle}
                </h2>
              </motion.div>
              <motion.div variants={venueLine(reduce, 1)} className="text-center">
                <p className={`text-[0.95rem] leading-loose ${script}`}>
                  {text.dateLine}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 2)} className="text-center">
                <p className={`text-[0.95rem] leading-loose text-[#7A202E] ${script}`}>
                  {text.schedule}
                </p>
              </motion.div>

              <ol className="timeline mx-auto mt-6 w-full max-w-sm">
                {text.beats.map((beat, beatIndex) => {
                  const base = 3 + beatIndex * 3;
                  return (
                    <li key={`${beat.time}-${beat.title}`} className="space-y-0.5 text-left">
                      <motion.p
                        variants={venueLine(reduce, base)}
                        className={`text-[0.95rem] leading-loose text-[#6e1d2a] ${script}`}
                      >
                        • {beat.time} {beat.title}
                      </motion.p>
                      <motion.p
                        variants={venueLine(reduce, base + 1)}
                        className={`text-sm leading-relaxed text-[#7A202E] ${script}`}
                      >
                        {beat.detail}
                      </motion.p>
                    </li>
                  );
                })}
              </ol>

              <motion.div variants={venueLine(reduce, 9)} className="mt-8 text-center">
                <p className={`text-xs leading-relaxed tracking-[0.12em] text-[#b08948] ${script}`}>
                  {text.addressLabel}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 10)} className="mt-1.5 text-center">
                <p className={`font-medium text-[0.95rem] leading-loose text-[#6e1d2a] ${script}`}>
                  {text.venueName}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 11)} className="text-center">
                <p className={`text-sm leading-relaxed text-[#7A202E] ${script}`}>
                  {text.addressJa}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 12)} className="text-center">
                <p className={`text-sm leading-relaxed text-[#7A202E] ${script}`}>
                  {text.addressEn}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 13)} className="mt-2 text-center">
                <p className={`text-xs leading-relaxed text-[#7A202E] ${script}`}>
                  {text.station}
                </p>
              </motion.div>
              <motion.div variants={venueLine(reduce, 14)} className="mt-4 text-center">
                <a
                  href={weddingConfig.venue.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#b08948] bg-[#FFF8E7]/85 px-4 py-2 text-sm text-[#6E1D2A] ${script}`}
                >
                  <MapPin className="h-4 w-4" aria-hidden />
                  {text.maps}
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>

        <section
          id="gallery"
          className="relative mx-auto min-h-[100dvh] w-full overflow-hidden bg-[#F8F1E5] px-5 py-16"
        >
          <SectionFeathers />
          <motion.div
            className="relative z-10"
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, amount: 0.12 }}
            variants={staggerParent(reduce, 0.12)}
          >
            <motion.h2
              variants={fadeUp(reduce)}
              className={`mb-6 text-center text-xl text-[#6E1D2A] ${script}`}
            >
              {text.galleryTitle}
            </motion.h2>
            <div className="grid grid-cols-2 gap-3">
              {weddingConfig.assets.gallery.map((src, index) => (
                <motion.figure
                  key={src}
                  variants={fadeUp(reduce)}
                  className={`overflow-hidden rounded-2xl border border-[#b08948]/45 bg-[#fff8f2] shadow-[0_10px_24px_rgba(110,29,42,0.08)] ${
                    index === 0 ? "col-span-2" : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={`${weddingConfig.groomName} & ${weddingConfig.brideName}`}
                    className={`w-full object-cover ${
                      index === 0 ? "aspect-[5/4]" : "aspect-square"
                    }`}
                  />
                </motion.figure>
              ))}
            </div>
          </motion.div>
        </section>

        <section
          id="countdown"
          className="relative mx-auto w-full overflow-hidden bg-[#F8F1E5] py-6"
          aria-label={text.countdownTitle}
        >
          <motion.div
            className="relative mx-auto w-full"
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.85, ease: "easeOut" }
            }
          >
            <div className="relative w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={weddingConfig.assets.countdown}
                alt=""
                className="block h-auto w-full"
              />
              {COUNTDOWN_UNITS.map((unit, index) => (
                <div
                  key={unit.key}
                  style={{
                    position: "absolute",
                    top: "59.5%",
                    left: unit.left,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <motion.p
                    className="countdown-figure font-display font-bold text-[#6E1D2A]"
                    style={{
                      fontSize: "26px",
                      fontWeight: 700,
                      color: "#6E1D2A",
                    }}
                    initial={reduce ? false : { opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : {
                            duration: 0.85,
                            ease: [0.22, 1, 0.36, 1],
                            delay: index * 0.1,
                          }
                    }
                  >
                    {parts ? String(parts[index]).padStart(2, "0") : "00"}
                  </motion.p>
                </div>
              ))}
            </div>
          </motion.div>
        </section>

        <section
          id="rsvp"
          className="relative mx-auto min-h-[100dvh] w-full overflow-x-hidden bg-[#F8F1E5] px-3 py-6"
        >
          <motion.div
            className="relative z-10 mx-auto flex min-h-[calc(100dvh-3rem)] w-full flex-col overflow-hidden rounded-3xl border border-[#C9A25E]/40 bg-[#F8F1E5] px-[8%] pb-20 pt-16 shadow-[inset_0_0_0_4px_#F8F1E5,inset_0_0_0_5px_rgba(201,162,94,0.4)]"
            initial={reduce ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={
              reduce ? { duration: 0 } : { duration: 0.85, ease: "easeOut" }
            }
          >
            <RsvpFiligree />
            <motion.p
              {...rsvpRowReveal(reduce, 0)}
              className={`relative z-10 mx-auto mb-3 max-w-full rounded-full border border-[#b08948]/50 bg-[#FFF8E7]/88 px-3 py-1.5 text-center text-[0.68rem] leading-relaxed text-[#6E1D2A] ${script}`}
            >
              {text.rsvpDeadline}
            </motion.p>
            <motion.h2
              {...rsvpRowReveal(reduce, 1)}
              className={`relative z-10 mb-3 text-center text-lg leading-relaxed text-[#6E1D2A] ${script}`}
            >
              {text.rsvpTitle}
            </motion.h2>

            {isSubmitted || isDuplicate || deadlineClosed ? (
              <motion.p
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.85, ease: inkEase }}
                className={`relative z-10 rounded-xl border border-[#b08948]/50 bg-[#FFF8E7]/90 p-5 text-center leading-relaxed ${script}`}
              >
                {deadlineClosed && !isSubmitted && !isDuplicate
                  ? text.closed
                  : isDuplicate
                    ? text.duplicate
                    : text.thanks}
              </motion.p>
            ) : (
              <form
                className="relative z-10 space-y-2.5"
                onSubmit={onReply}
              >
                <motion.label {...rsvpRowReveal(reduce, 2)} className={`block text-xs ${script}`}>
                  {text.fullName}
                  <input
                    className="gold-field mt-1 !py-2"
                    name="name"
                    required
                    autoComplete="name"
                  />
                </motion.label>
                <motion.label {...rsvpRowReveal(reduce, 3)} className={`block text-xs ${script}`}>
                  {text.phone}
                  <input
                    className="gold-field mt-1 !py-2"
                    name="phone"
                    required
                    placeholder={text.phoneHint}
                    autoComplete="tel"
                  />
                </motion.label>
                <motion.label {...rsvpRowReveal(reduce, 4)} className={`block text-xs ${script}`}>
                  {text.email}
                  <input
                    className="gold-field mt-1 !py-2"
                    type="email"
                    name="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder={text.emailHint}
                  />
                </motion.label>
                <motion.div
                  {...rsvpRowReveal(reduce, 5)}
                  className="grid grid-cols-2 gap-2"
                >
                  <label className={`gold-choice items-start text-[0.68rem] leading-snug ${script}`}>
                    <input type="radio" name="side" value="groom" required />
                    {text.groomSide}
                  </label>
                  <label className={`gold-choice items-start text-[0.68rem] leading-snug ${script}`}>
                    <input type="radio" name="side" value="bride" />
                    {text.brideSide}
                  </label>
                </motion.div>
                <motion.div
                  {...rsvpRowReveal(reduce, 6)}
                  className="grid gap-2"
                >
                  <label className={`gold-choice text-[0.72rem] ${script}`}>
                    <input type="radio" name="attendance" value="accept" required />
                    {text.attend}
                  </label>
                  <label className={`gold-choice text-[0.72rem] ${script}`}>
                    <input type="radio" name="attendance" value="decline" />
                    {text.decline}
                  </label>
                </motion.div>
                <motion.label {...rsvpRowReveal(reduce, 7)} className={`block text-xs ${script}`}>
                  {text.accompanying}
                  <textarea
                    className="gold-field mt-1 min-h-[3.4rem] resize-y !py-2"
                    name="accompanying"
                    placeholder={text.accompanyingHint}
                    value={company}
                    onChange={(event) => setCompany(event.target.value)}
                  />
                </motion.label>
                <motion.fieldset {...rsvpRowReveal(reduce, 8)} className="grid grid-cols-2 gap-2">
                  <legend className={`col-span-2 mb-1 text-xs ${script}`}>
                    {text.children}
                  </legend>
                  <label className={`gold-choice text-[0.72rem] ${script}`}>
                    <input
                      type="radio"
                      name="hasChildren"
                      value="no"
                      checked={!hasChildren}
                      onChange={() => {
                        setHasChildren(false);
                        setChildDetails("");
                      }}
                    />
                    {text.childrenNo}
                  </label>
                  <label className={`gold-choice text-[0.72rem] ${script}`}>
                    <input
                      type="radio"
                      name="hasChildren"
                      value="yes"
                      checked={hasChildren}
                      onChange={() => setHasChildren(true)}
                    />
                    {text.childrenYes}
                  </label>
                </motion.fieldset>
                <AnimatePresence initial={false}>
                  {hasChildren ? (
                    <motion.div
                      key="child-details"
                      className="overflow-hidden"
                      initial={reduce ? false : { opacity: 0, y: 18, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 18, height: 0 }}
                      transition={{
                        duration: reduce ? 0 : 0.85,
                        delay: reduce ? 0 : 0.065,
                        ease: inkEase,
                      }}
                    >
                      <label className={`block text-xs ${script}`}>
                        {text.childDetails}
                        <input
                          className="gold-field mt-1 !py-2"
                          name="childDetails"
                          required
                          placeholder={text.childDetailsHint}
                          value={childDetails}
                          autoComplete="off"
                          onChange={(event) => setChildDetails(event.target.value)}
                        />
                      </label>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
                <motion.label {...rsvpRowReveal(reduce, 9)} className={`block text-xs ${script}`}>
                  {text.guestCount}
                  <input
                    className="gold-field mt-1 tabular-nums !py-2"
                    name="guests"
                    readOnly
                    value={guestTotal}
                    aria-live="polite"
                  />
                </motion.label>
                <motion.label {...rsvpRowReveal(reduce, 10)} className={`block text-xs ${script}`}>
                  {text.diet}
                  <input
                    className="gold-field mt-1 !py-2"
                    name="diet"
                    placeholder={text.dietHint}
                  />
                </motion.label>
                <motion.label {...rsvpRowReveal(reduce, 11)} className={`block text-xs ${script}`}>
                  {text.wishes}
                  <textarea
                    className="gold-field mt-1 min-h-[4.4rem] resize-y !py-2"
                    name="wishes"
                  />
                </motion.label>
                <motion.button
                  {...rsvpRowReveal(reduce, 12)}
                  type="submit"
                  className={`gold-button w-full text-sm ${script}`}
                >
                  {text.send}
                </motion.button>
              </form>
            )}
            <motion.p
              {...rsvpRowReveal(reduce, 13)}
              className={`relative z-10 mt-5 whitespace-pre-line text-center text-[0.72rem] leading-relaxed text-[#6E1D2A] ${script}`}
            >
              {text.arrivalNote}
            </motion.p>
          </motion.div>
        </section>
      </motion.div>
    </article>
  );
}
