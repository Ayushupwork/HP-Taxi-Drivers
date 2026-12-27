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
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const inEditable = isEditableTarget(e.target);

      // F12
      if (e.key === "F12") {
        e.preventDefault();
        return;
      }

      // Ctrl+Shift+I / J / C (Windows/Linux) or Cmd+Option+I / J / C (macOS)
      if (
        ((e.ctrlKey && e.shiftKey) || (e.metaKey && e.altKey)) &&
        (key === "i" || key === "j" || key === "c")
      ) {
        e.preventDefault();
        return;
      }

      // Ctrl/Cmd + U (View Source), S (Save), P (Print)
      if (
        ctrlOrMeta &&
        !e.shiftKey &&
        !e.altKey &&
        (key === "u" || key === "s" || key === "p")
      ) {
        e.preventDefault();
        return;
      }

      // Ctrl/Cmd + C (Copy), X (Cut), A (Select All) outside editable fields
      if (
        !inEditable &&
        ctrlOrMeta &&
        !e.shiftKey &&
        !e.altKey &&
        (key === "c" || key === "x" || key === "a")
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", preventOutsideEditable);
    document.addEventListener("copy", preventOutsideEditable);
    document.addEventListener("cut", preventOutsideEditable);
    document.addEventListener("selectstart", preventOutsideEditable);
    document.addEventListener("dragstart", preventOutsideEditable);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.classList.remove("security-protected");
      document.removeEventListener("contextmenu", preventOutsideEditable);
      document.removeEventListener("copy", preventOutsideEditable);
      document.removeEventListener("cut", preventOutsideEditable);
      document.removeEventListener("selectstart", preventOutsideEditable);
      document.removeEventListener("dragstart", preventOutsideEditable);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
