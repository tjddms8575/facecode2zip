import { useEffect, useState } from "react";

const SESSION_KEY = "exitIntentShown";

/**
 * Fires `onExit` once per session when the user tries to leave:
 *  - Mobile/tablet : back-button intercept via history pushState sentinel
 *  - Desktop       : mouseleave on document (cursor exits viewport toward top)
 *
 * Key design notes:
 * - We push a sentinel history entry on mount. Any subsequent popstate means
 *   the user pressed back FROM that sentinel — we don't check e.state (which
 *   is the destination state, typically null) but instead track whether the
 *   sentinel is still active via a closure variable.
 * - Once fired we set `active = false` so further back presses are not
 *   intercepted (user can navigate away normally after dismissing the modal).
 */
export default function useExitIntent(onExit) {
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    // Only fire once per browser session
    if (sessionStorage.getItem(SESSION_KEY)) return;

    let active = true;

    const fire = () => {
      if (!active) return;
      if (sessionStorage.getItem(SESSION_KEY)) return;
      active = false; // stop intercepting further back presses
      sessionStorage.setItem(SESSION_KEY, "1");
      setTriggered(true);
      onExit?.();
    };

    // ── Desktop: mouse exits viewport toward the top ──
    const handleMouseLeave = (e) => {
      if (e.clientY <= 0) fire();
    };
    document.addEventListener("mouseleave", handleMouseLeave);

    // ── Mobile: intercept the first back-button press ──
    // Push a sentinel entry on top of the current page. When the user presses
    // back they leave this entry — popstate fires with the page underneath as
    // the new current entry. We immediately re-push to keep them on the page,
    // then show the modal.
    window.history.pushState(null, "");

    const handlePopState = () => {
      if (!active) return;
      // Re-push so the user stays on the result page while the modal is shown
      window.history.pushState(null, "");
      fire();
    };
    window.addEventListener("popstate", handlePopState);

    return () => {
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("popstate", handlePopState);
    };
  }, [onExit]);

  return { triggered };
}
