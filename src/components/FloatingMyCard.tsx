"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import type { Session } from "@supabase/supabase-js";
import { QrCode, X } from "lucide-react";
import {
  supabase,
  isSupabaseConfigured,
  type SupabaseDriverRow,
} from "@/lib/supabase";
import { useLanguage } from "@/context/LanguageContext";
import DigitalDriverCard from "./DigitalDriverCard";
import "./FloatingMyCard.css";

function getInitials(name?: string | null): string {
  const cleaned = (name || "").trim();
  if (!cleaned) return "HP";
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return Array.from(parts[0])[0]?.toUpperCase() || "HP";
  }
  const first = Array.from(parts[0])[0] || "";
  const last = Array.from(parts[parts.length - 1])[0] || "";
  return `${first}${last}`.toUpperCase();
}

export default function FloatingMyCard() {
  const pathname = usePathname();
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [session, setSession] = useState<Session | null>(null);
  const [drivers, setDrivers] = useState<SupabaseDriverRow[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [thumbFailed, setThumbFailed] = useState<boolean>(false);

  const loadDriverProfileForUser = useCallback(
    async (activeSession: Session | null) => {
      if (!isSupabaseConfigured || !activeSession?.user) {
        setDrivers([]);
        setModalOpen(false);
        return;
      }

      try {
        const userId = activeSession.user.id;
        const userEmail = activeSession.user.email || "";

        let { data, error } = await supabase
          .from("drivers")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false });

        if (error && /created_at/i.test(error.message)) {
          const retry = await supabase
            .from("drivers")
            .select("*")
            .eq("user_id", userId);
          data = retry.data;
          error = retry.error;
        }

        if (error && /user_id/i.test(error.message) && userEmail) {
          const byEmail = await supabase
            .from("drivers")
            .select("*")
            .eq("email", userEmail);
          data = byEmail.data;
          error = byEmail.error;
        }

        if (error || !data || data.length === 0) {
          setDrivers([]);
          return;
        }

        const rows = data as SupabaseDriverRow[];
        setDrivers(rows);
        setSelectedIdx((prev) => (prev < rows.length ? prev : 0));
      } catch {
        setDrivers([]);
      }
    },
    []
  );

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const nextSession = data.session ?? null;
        setSession(nextSession);
        void loadDriverProfileForUser(nextSession);
      })
      .catch(() => undefined);

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      void loadDriverProfileForUser(nextSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadDriverProfileForUser]);

  useEffect(() => {
    setModalOpen(false);
    if (session?.user) {
      void loadDriverProfileForUser(session);
    }
  }, [pathname, session, loadDriverProfileForUser]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const activeDriver = drivers[selectedIdx] || drivers[0] || null;

  useEffect(() => {
    setThumbFailed(false);
  }, [activeDriver?.id, activeDriver?.profile_photo_url]);

  // Show ONLY when logged in AND has a driver profile in public.drivers
  if (!session?.user || !activeDriver) {
    return null;
  }

  const driverName = (activeDriver.full_name || "Driver").trim();
  const plateUpper = (activeDriver.taxi_number || "HP TAXI")
    .trim()
    .toUpperCase();
  const photoUrl = (
    activeDriver.profile_photo_url ||
    activeDriver.profile_photo ||
    ""
  ).trim();
  const initials = getInitials(driverName);

  return (
    <>
      {/* Fixed Bottom-Right Floating Trigger */}
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="fmc-trigger-btn"
        aria-label={
          isHi
            ? `मेरा डिजिटल ड्राइवर कार्ड खोलें (${plateUpper})`
            : `Open My Digital Driver Card (${plateUpper})`
        }
      >
        <span className="fmc-desktop-avatar" aria-hidden="true">
          {photoUrl && !thumbFailed ? (
            <img
              src={photoUrl}
              alt={`${driverName} — HP Taxi Hub verified operator`}
              width={36}
              height={36}
              loading="lazy"
              decoding="async"
              onError={() => setThumbFailed(true)}
            />
          ) : (
            <span>{initials}</span>
          )}
        </span>

        <span className="fmc-desktop-meta">
          <strong className="fmc-desktop-name">{driverName}</strong>
          <span className="fmc-desktop-plate">{plateUpper}</span>
        </span>

        <span className="fmc-my-card-pill">
          <QrCode size={15} />
          <span>{isHi ? "मेरा कार्ड" : "My Card"}</span>
        </span>
      </button>

      {/* Centered, Crisp Digital Driver Card Popup Modal */}
      {modalOpen && (
        <div
          className="fmc-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={
            isHi ? "मेरा डिजिटल ड्राइवर कार्ड" : "My Digital Driver Card"
          }
          onClick={() => setModalOpen(false)}
        >
          <div
            className="fmc-modal-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="fmc-modal-topbar">
              <div className="fmc-modal-titles">
                <span className="fmc-modal-eyebrow">
                  <QrCode size={12} />
                  <span>hptaxihub.com</span>
                </span>
                <h2>
                  {isHi
                    ? "मेरा डिजिटल ड्राइवर कार्ड"
                    : "My Digital Driver Card"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="fmc-modal-close"
                aria-label={isHi ? "बंद करें" : "Close"}
              >
                <X size={18} />
              </button>
            </div>

            {drivers.length > 1 && (
              <div className="fmc-vehicle-switcher">
                {drivers.map((d, idx) => (
                  <button
                    key={String(d.id)}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`fmc-vehicle-chip ${
                      idx === selectedIdx ? "is-active" : ""
                    }`}
                  >
                    {(d.taxi_number || "Taxi").toUpperCase()}
                  </button>
                ))}
              </div>
            )}

            <DigitalDriverCard driver={activeDriver} inModal />
          </div>
        </div>
      )}
    </>
  );
}
