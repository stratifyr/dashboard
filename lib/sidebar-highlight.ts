export type SidebarHighlightTarget =
  "strategy" | "universe" | "backtest" | "holdings" | "indices";

const SIDEBAR_HIGHLIGHT_EVENT = "sidebar:highlight";

export function setSidebarHighlight(target: SidebarHighlightTarget | null) {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent<SidebarHighlightTarget | null>(SIDEBAR_HIGHLIGHT_EVENT, {
      detail: target,
    }),
  );
}

export function subscribeToSidebarHighlight(
  handler: (target: SidebarHighlightTarget | null) => void,
) {
  const listener = (event: Event) => {
    const target = (event as CustomEvent<SidebarHighlightTarget | null>).detail;

    handler(target ?? null);
  };

  window.addEventListener(SIDEBAR_HIGHLIGHT_EVENT, listener);

  return () => {
    window.removeEventListener(SIDEBAR_HIGHLIGHT_EVENT, listener);
  };
}
