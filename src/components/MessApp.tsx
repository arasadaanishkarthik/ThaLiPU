"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import Dashboard from "./Dashboard";
import HostelPage from "./HostelPage";
import ErrorBoundary from "./ErrorBoundary";
import { HOSTELS } from "@/config/hostels";
import { useHostelData } from "@/lib/useHostelData";
import { isValidKey, todayKey } from "@/lib/date";
import {
  clearDefaultHostel as clearStoredDefaultHostel,
  readDefaultHostel,
  resolveHostelId,
  saveDefaultHostel,
} from "@/lib/defaultHostel";

const EASE = [0.22, 1, 0.36, 1] as const;

function readUrl() {
  const p = new URLSearchParams(window.location.search);
  const hostel = resolveHostelId(p.get("hostel"));
  const date = p.get("date");
  return {
    hostel,
    date: isValidKey(date) ? date : null,
  };
}

export default function MessApp() {
  const hostelData = useHostelData();
  const [hostelId, setHostelId] = useState<string | null>(null);
  /** null = automatic (today, or tomorrow after dinner); string = explicitly selected date. */
  const [date, setDate] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [defaultHostel, setDefaultHostelState] = useState<string | null>(null);
  const [introPlayed, setIntroPlayed] = useState(false);
  /** True once an open hostel fully covers the dashboard, so it can skip painting. */
  const [covered, setCovered] = useState(false);
  const pushed = useRef(false);

  useEffect(() => {
    const url = readUrl();
    setDate(url.date);
    setHostelId(url.hostel);
    setReady(true);
    setDefaultHostelState(readDefaultHostel());

    const onPop = () => {
      const u = readUrl();
      pushed.current = !!u.hostel && pushed.current;
      setHostelId(u.hostel);
      setDate(u.date);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!hostelId) setCovered(false);
    document.documentElement.style.overflow = hostelId ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [hostelId]);

  const open = useCallback((id: string) => {
    // A transition lets React render the hostel page in slices instead of
    // blocking the tap for the whole render.
    startTransition(() => {
      setHostelId(id);
      setDate(null);
    });
    window.history.pushState(null, "", `?hostel=${id}`);
    pushed.current = true;
  }, []);

  const setDefaultHostel = useCallback((id: string) => {
    const saved = saveDefaultHostel(id);
    if (saved) {
      setDefaultHostelState(saved);
    }
  }, []);

  const clearDefaultHostel = useCallback(() => {
    clearStoredDefaultHostel();
    setDefaultHostelState(null);
  }, []);

  const close = useCallback(() => {
    if (!hostelId) return;
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
      return;
    }
    window.history.replaceState(null, "", window.location.pathname);
    setHostelId(null);
  }, [hostelId]);

  const changeDate = useCallback(
    (d: string) => {
      setDate(d);
      if (hostelId) {
        const q = d === todayKey() ? `?hostel=${hostelId}` : `?hostel=${hostelId}&date=${d}`;
        window.history.replaceState(null, "", q);
      }
    },
    [hostelId]
  );

  const hostelCfg = hostelId ? HOSTELS.find((h) => h.id === hostelId) ?? null : null;

  return (
    <MotionConfig reducedMotion="user" transition={{ ease: EASE }}>
      <div
        inert={hostelId ? true : undefined}
        aria-hidden={hostelId ? true : undefined}
        className={covered ? "invisible" : undefined}
      >
        <Dashboard
          hostelData={hostelData}
          defaultHostel={defaultHostel}
          activeHostelId={hostelId}
          onOpen={open}
          onSetDefaultHostel={setDefaultHostel}
          onClearDefaultHostel={clearDefaultHostel}
          playIntro={!introPlayed}
          onIntroDone={() => setIntroPlayed(true)}
        />
      </div>

      <AnimatePresence initial={false}>
        {hostelId && hostelCfg && ready && (
          <motion.div
            key={hostelId}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 18, transition: { duration: 0.25, ease: EASE } }}
            transition={{ duration: 0.38, ease: EASE }}
            onAnimationComplete={(def) => {
              if (def && typeof def === "object" && "opacity" in def && def.opacity === 1) setCovered(true);
            }}
            style={{ willChange: "transform, opacity" }}
            className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-paper"
            role="dialog"
            aria-modal="true"
            aria-label={`${hostelCfg.name} mess menu`}
          >
            <ErrorBoundary
              resetKey={hostelId}
              fallback={
                <div className="mx-auto max-w-md px-6 py-24 text-center">
                  <p className="font-serif text-2xl text-ink">Sorry, this menu couldn&rsquo;t be displayed.</p>
                  <button
                    type="button"
                    onClick={close}
                    className="label mt-6 !text-ink underline underline-offset-4"
                  >
                    &larr; Back to hostels
                  </button>
                </div>
              }
            >
              <HostelPage
                hostel={hostelCfg}
                index={HOSTELS.findIndex((h) => h.id === hostelId)}
                state={hostelData(hostelId)}
                date={date}
                isDefault={defaultHostel === hostelId}
                onSetDefault={() => setDefaultHostel(hostelId)}
                onClearDefault={clearDefaultHostel}
                onDateChange={changeDate}
                onBack={close}
              />
            </ErrorBoundary>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
