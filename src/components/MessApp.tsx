"use client";

import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import Dashboard from "./Dashboard";
import HostelPage from "./HostelPage";
import ErrorBoundary from "./ErrorBoundary";
import { HOSTELS } from "@/config/hostels";
import { useHostelData } from "@/lib/useHostelData";
import { isValidKey, todayKey } from "@/lib/date";

const STORAGE_KEY = "thalipu-hostel";
const LEGACY_STORAGE_KEYS = ["mess-register-hostel", "mess:lastHostel", "messora:lastHostel"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

function resolveHostelId(raw: string | null): string | null {
  if (!raw) return null;
  // Map legacy h1..h10 ids cleanly to bh1..bh10
  const normalized = /^h([1-9]|10)$/.test(raw) ? `b${raw}` : raw;
  return HOSTELS.some((h) => h.id === normalized) ? normalized : null;
}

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
  const [lastHostel, setLastHostel] = useState<string | null>(null);
  const [introPlayed, setIntroPlayed] = useState(false);
  const pushed = useRef(false);

  useEffect(() => {
    const url = readUrl();
    setDate(url.date);
    setHostelId(url.hostel);
    setReady(true);

    try {
      let saved = resolveHostelId(localStorage.getItem(STORAGE_KEY));
      if (!saved) {
        for (const oldKey of LEGACY_STORAGE_KEYS) {
          const candidate = resolveHostelId(localStorage.getItem(oldKey));
          if (candidate) {
            saved = candidate;
            localStorage.setItem(STORAGE_KEY, candidate);
            break;
          }
        }
      }
      if (url.hostel) {
        localStorage.setItem(STORAGE_KEY, url.hostel);
        setLastHostel(url.hostel);
      } else if (saved) {
        setLastHostel(saved);
      }
    } catch {}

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
    document.documentElement.style.overflow = hostelId ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [hostelId]);

  const open = useCallback((id: string) => {
    setHostelId(id);
    setDate(null);
    setLastHostel(id);
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch {}
    window.history.pushState(null, "", `?hostel=${id}`);
    pushed.current = true;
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
      <LayoutGroup>
        <div inert={hostelId ? true : undefined} aria-hidden={hostelId ? true : undefined}>
          <Dashboard
            hostelData={hostelData}
            lastHostel={lastHostel}
            activeHostelId={hostelId}
            onOpen={open}
            playIntro={!introPlayed}
            onIntroDone={() => setIntroPlayed(true)}
          />
        </div>

        <AnimatePresence initial={false}>
          {hostelId && hostelCfg && ready && (
            <motion.div
              key={hostelId}
              layoutId={`hostel-card-${hostelId}`}
              transition={{ duration: 0.55, ease: EASE }}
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
                  onDateChange={changeDate}
                  onBack={close}
                />
              </ErrorBoundary>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </MotionConfig>
  );
}
