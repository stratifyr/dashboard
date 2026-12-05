export type PlayzoneSidebarTarget =
  "strategy" | "universe" | "backtest" | "holdings" | "indices";

const PLAYZONE_SIDEBAR_HIGHLIGHT_EVENT = "playzone:sidebar-highlight";

export function setPlayzoneSidebarHighlight(
  target: PlayzoneSidebarTarget | null,
) {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent<PlayzoneSidebarTarget | null>(
      PLAYZONE_SIDEBAR_HIGHLIGHT_EVENT,
      { detail: target },
    ),
  );
}

export function subscribeToPlayzoneSidebarHighlight(
  handler: (target: PlayzoneSidebarTarget | null) => void,
) {
  const listener = (event: Event) => {
    const target = (event as CustomEvent<PlayzoneSidebarTarget | null>).detail;

    handler(target ?? null);
  };

  window.addEventListener(PLAYZONE_SIDEBAR_HIGHLIGHT_EVENT, listener);

  return () => {
    window.removeEventListener(PLAYZONE_SIDEBAR_HIGHLIGHT_EVENT, listener);
  };
}
