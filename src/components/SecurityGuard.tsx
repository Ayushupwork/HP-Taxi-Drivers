"use client";

import { useEffect } from "react";

function isEditableTarget(target: EventTarget | null): boolean {
  const el =
    target instanceof Element
      ? target
      : target instanceof Node
      ? target.parentElement
      : null;
  if (!el) return false;
  return Boolean(
    el.closest("input, textarea, select, [contenteditable='true']")
  );
}

function blockEvent(e: Event): void {
  e.preventDefault();
  e.stopPropagation();
}

/**
 * Production-only client-side anti-inspect, anti-copy & anti-drag guard.
 * Renders nothing (zero DOM/SSR impact on Googlebot & SEO crawlers) and
 * preserves selection/copy/paste inside editable form fields.
 */
export default function SecurityGuard() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    document.body.classList.add("security-protected");

    const preventOutsideEditable = (e: Event) => {
      if (isEditableTarget(e.target)) return;
      blockEvent(e);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = (e.key || "").toLowerCase();
      const code = e.code || "";
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const inEditable = isEditableTarget(e.target);

      const isKey = (letter: string, keyCode: string) =>
        key === letter || code === keyCode;

      // F12
      if (key === "f12" || code === "F12") {
        blockEvent(e);
        return;
      }

      // Ctrl/Cmd + Shift + I / J / C / K / M (DevTools, Inspect, Console, Device Toolbar)
      if (
        ctrlOrMeta &&
        e.shiftKey &&
        (isKey("i", "KeyI") ||
          isKey("j", "KeyJ") ||
          isKey("c", "KeyC") ||
          isKey("k", "KeyK") ||
          isKey("m", "KeyM"))
      ) {
        blockEvent(e);
        return;
      }

      // Ctrl/Cmd + Option/Alt + I / J / C / U (macOS / Safari DevTools & View Source)
      if (
        ctrlOrMeta &&
        e.altKey &&
        (isKey("i", "KeyI") ||
          isKey("j", "KeyJ") ||
          isKey("c", "KeyC") ||
          isKey("u", "KeyU"))
      ) {
        blockEvent(e);
        return;
      }

      // Ctrl/Cmd + U (View Source) & Ctrl/Cmd + S (Save Page)
      if (
        ctrlOrMeta &&
        !e.shiftKey &&
        !e.altKey &&
        (isKey("u", "KeyU") || isKey("s", "KeyS"))
      ) {
        blockEvent(e);
        return;
      }

      // Ctrl/Cmd + C / X / A / P outside editable fields
      if (
        !inEditable &&
        ctrlOrMeta &&
        !e.shiftKey &&
        !e.altKey &&
        (isKey("c", "KeyC") ||
          isKey("x", "KeyX") ||
          isKey("a", "KeyA") ||
          isKey("p", "KeyP"))
      ) {
        blockEvent(e);
      }
    };

    const captureOpts: AddEventListenerOptions = { capture: true };

    document.addEventListener("contextmenu", preventOutsideEditable, captureOpts);
    document.addEventListener("copy", preventOutsideEditable, captureOpts);
    document.addEventListener("cut", preventOutsideEditable, captureOpts);
    document.addEventListener("selectstart", preventOutsideEditable, captureOpts);
    document.addEventListener("dragstart", preventOutsideEditable, captureOpts);
    window.addEventListener("keydown", handleKeyDown, captureOpts);

    return () => {
      document.body.classList.remove("security-protected");
      document.removeEventListener("contextmenu", preventOutsideEditable, captureOpts);
      document.removeEventListener("copy", preventOutsideEditable, captureOpts);
      document.removeEventListener("cut", preventOutsideEditable, captureOpts);
      document.removeEventListener("selectstart", preventOutsideEditable, captureOpts);
      document.removeEventListener("dragstart", preventOutsideEditable, captureOpts);
      window.removeEventListener("keydown", handleKeyDown, captureOpts);
    };
  }, []);

  return null;
}
