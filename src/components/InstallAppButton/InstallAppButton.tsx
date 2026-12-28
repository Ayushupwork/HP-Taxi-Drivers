"use client";

import { useState, useEffect } from "react";
import { Download, Share, PlusSquare, Smartphone, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import "./InstallAppButton.css";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

// Module-level shared PWA prompt state so multiple mounted buttons stay in sync
let sharedDeferredPrompt: BeforeInstallPromptEvent | null = null;
let sharedInstalled = false;
const listeners = new Set<() => void>();
let globalListenersAttached = false;

function notifyAll() {
  listeners.forEach((fn) => fn());
}

function attachGlobalPwaListeners() {
  if (globalListenersAttached || typeof window === "undefined") return;
  globalListenersAttached = true;

  sharedInstalled =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    Boolean((window.navigator as { standalone?: boolean }).standalone);

  window.addEventListener("beforeinstallprompt", (e: Event) => {
    e.preventDefault();
    sharedDeferredPrompt = e as BeforeInstallPromptEvent;
    notifyAll();
  });

  window.addEventListener("appinstalled", () => {
    sharedInstalled = true;
    sharedDeferredPrompt = null;
    notifyAll();
  });
}

interface InstallAppButtonProps {
  variant?: "footer" | "hero" | "topbar" | "floating";
}

export default function InstallAppButton({
  variant = "footer",
}: InstallAppButtonProps) {
  const { lang } = useLanguage();
  const isHi = lang === "hi";

  const [mounted, setMounted] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [, setTick] = useState(0);
  const [showGuideModal, setShowGuideModal] = useState(false);

  useEffect(() => {
    attachGlobalPwaListeners();
    setMounted(true);
    setIsStandalone(sharedInstalled);

    const ua = window.navigator.userAgent || "";
    setIsIos(/iPad|iPhone|iPod/i.test(ua) && !("MSStream" in window));

    const sync = () => {
      setIsStandalone(sharedInstalled);
      if (sharedInstalled) setShowGuideModal(false);
      setTick((n) => n + 1);
    };

    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  useEffect(() => {
    if (!showGuideModal) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowGuideModal(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [showGuideModal]);

  // Hide on SSR or when already installed in standalone mode
  if (!mounted || isStandalone) return null;

  const handleInstallClick = async () => {
    if (sharedDeferredPrompt) {
      const promptEvent = sharedDeferredPrompt;
      sharedDeferredPrompt = null;
      notifyAll();
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === "accepted") {
          sharedInstalled = true;
          notifyAll();
        }
      } catch {
        setShowGuideModal(true);
      }
      return;
    }

    // iOS Safari or browsers where native prompt hasn't fired yet
    setShowGuideModal(true);
  };

  const renderButton = () => {
    if (variant === "topbar") {
      return (
        <button
          type="button"
          onClick={handleInstallClick}
          className="iab-topbar-btn"
          aria-label={
            isHi ? "HP Taxi Hub ऐप डाउनलोड करें" : "Download HP Taxi Hub App"
          }
        >
          <span className="iab-topbar-taxi" aria-hidden="true">
            🚕
          </span>
          <span>{isHi ? "ऐप डाउनलोड करें" : "Download App"}</span>
          <Download size={13} />
        </button>
      );
    }

    if (variant === "floating") {
      return (
        <button
          type="button"
          onClick={handleInstallClick}
          className="iab-floating-btn"
          aria-label={
            isHi ? "HP Taxi Hub ऐप डाउनलोड करें" : "Download HP Taxi Hub App"
          }
        >
          <span className="iab-floating-taxi" aria-hidden="true">
            🚕
          </span>
          <span className="iab-floating-label">
            {isHi ? "ऐप डाउनलोड करें" : "Download App"}
          </span>
          <Download size={14} className="iab-floating-dl-icon" />
        </button>
      );
    }

    const isHero = variant === "hero";
    return (
      <button
        type="button"
        onClick={handleInstallClick}
        className={`iab-trigger-btn ${isHero ? "iab-hero-btn" : ""}`}
        aria-label={
          isHi ? "HP Taxi Hub ऐप डाउनलोड करें" : "Download HP Taxi Hub App"
        }
      >
        <Download size={isHero ? 16 : 15} />
        <span>
          {isHero
            ? isHi
              ? "ऐप डाउनलोड करें"
              : "Download App"
            : isHi
            ? "ऐप इंस्टॉल करें (Install App)"
            : "Install App / ऐप इंस्टॉल करें"}
        </span>
      </button>
    );
  };

  return (
    <>
      {renderButton()}

      {showGuideModal && (
        <div
          className="iab-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="iab-modal-title"
          onClick={() => setShowGuideModal(false)}
        >
          <div className="iab-card" onClick={(e) => e.stopPropagation()}>
            <div className="iab-top-accent" />

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="iab-close-btn"
              aria-label="Close install instructions"
            >
              <X size={18} />
            </button>

            <div className="iab-header">
              <span className="iab-icon-badge" aria-hidden="true">
                <Smartphone size={22} />
              </span>
              <h2 id="iab-modal-title" className="iab-title">
                {isHi
                  ? "HP Taxi Hub ऐप अपने फ़ोन में जोड़ें"
                  : "Install HP Taxi Hub on Your Phone"}
              </h2>
              <p className="iab-subtitle">
                {isHi
                  ? "बिना Play Store के सीधे होम स्क्रीन से 1-टैप में खोलें"
                  : "Open HP Taxi Hub in 1 tap right from your home screen — no Play Store needed"}
              </p>
            </div>

            <div className="iab-steps">
              {isIos ? (
                <>
                  <div className="iab-step">
                    <span className="iab-step-num">1</span>
                    <div className="iab-step-copy">
                      <p className="iab-step-hi" lang="hi">
                        नीचे Safari में <strong>Share (↑)</strong> आइकन पर टैप
                        करें।
                      </p>
                      <p className="iab-step-en">
                        Tap the <Share size={13} className="iab-inline-icon" />{" "}
                        <strong>Share</strong> icon in Safari.
                      </p>
                    </div>
                  </div>
                  <div className="iab-step">
                    <span className="iab-step-num">2</span>
                    <div className="iab-step-copy">
                      <p className="iab-step-hi" lang="hi">
                        नीचे स्क्रॉल करें और{" "}
                        <strong>&quot;Add to Home Screen&quot;</strong> चुनें।
                      </p>
                      <p className="iab-step-en">
                        Scroll down and tap{" "}
                        <PlusSquare size={13} className="iab-inline-icon" />{" "}
                        <strong>&quot;Add to Home Screen&quot;</strong>.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="iab-step">
                    <span className="iab-step-num">1</span>
                    <div className="iab-step-copy">
                      <p className="iab-step-hi" lang="hi">
                        अपने ब्राउज़र (Chrome/Edge) के ऊपर-दाएँ{" "}
                        <strong>मेनू (⋮)</strong> या Share बटन पर टैप करें।
                      </p>
                      <p className="iab-step-en">
                        Tap your browser menu (<strong>⋮</strong>) or{" "}
                        <strong>Share</strong> icon.
                      </p>
                    </div>
                  </div>
                  <div className="iab-step">
                    <span className="iab-step-num">2</span>
                    <div className="iab-step-copy">
                      <p className="iab-step-hi" lang="hi">
                        <strong>&quot;Install App&quot;</strong> या{" "}
                        <strong>&quot;Add to Home Screen&quot;</strong> पर टैप
                        करें।
                      </p>
                      <p className="iab-step-en">
                        Select <strong>&quot;Install App&quot;</strong> or{" "}
                        <strong>&quot;Add to Home Screen&quot;</strong>.
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="iab-done-btn"
            >
              {isHi ? "ठीक है, समझ गया" : "Got It / बंद करें"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
