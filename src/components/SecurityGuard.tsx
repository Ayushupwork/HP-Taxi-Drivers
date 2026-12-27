"use client";

import { useEffect } from "react";

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest("input, textarea, select, [contenteditable='true']")
  );
}

/**
 * Production-only client-side anti-inspect guard.
 * Renders nothing (zero DOM/SSR impact on Googlebot & SEO crawlers) and
 * preserves copy/paste and right-click inside form fields.
 */
export default function SecurityGuard() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    const handleContextMenu = (e: MouseEvent) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;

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

      // Ctrl+U / Cmd+U (View Source) & Ctrl+S / Cmd+S (Save Page)
      if (ctrlOrMeta && !e.shiftKey && !e.altKey && (key === "u" || key === "s")) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
