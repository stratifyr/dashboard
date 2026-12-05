"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  Brain,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Gamepad2,
  Globe,
  HistoryIcon,
  X,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import {
  setPlayzoneSidebarHighlight,
  type PlayzoneSidebarTarget,
} from "@/lib/playzone";
import { cn, formatDate } from "@/lib/utils";

type PlayzoneWelcomeToastProps = {
  userId: number;
  portfolioId?: number;
};

type StepKey = "strategy" | "universe" | "backtest" | "holdings" | "explore";

type GuideStep = {
  key: StepKey;
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  matchPath: string;
  sidebarTarget: PlayzoneSidebarTarget;
};

const TOAST_DELAY_MS = 450;

function getDismissedKey(userId: number) {
  return `playzone-dismissed:${userId}`;
}

function getProgressKey(userId: number) {
  return `playzone-progress:${userId}`;
}

function getBacktestHref(portfolioId: number) {
  const today = new Date();
  const oneYearAgo = new Date(
    today.getFullYear() - 1,
    today.getMonth(),
    today.getDate(),
  );

  return `/portfolios/${portfolioId}/backtest?start=${formatDate(oneYearAgo)}&end=${formatDate(today)}`;
}

function getGuideSteps(portfolioId?: number): GuideStep[] {
  if (!portfolioId) {
    return [];
  }

  return [
    {
      key: "strategy",
      icon: Brain,
      title: "Build your strategy",
      description:
        "Define your metrics, ranking criteria, and rebalance rules.",
      href: `/portfolios/${portfolioId}/strategy`,
      matchPath: `/portfolios/${portfolioId}/strategy`,
      sidebarTarget: "strategy",
    },
    {
      key: "universe",
      icon: Globe,
      title: "Explore your universe",
      description: "See which securities qualify and how they rank.",
      href: `/portfolios/${portfolioId}/universe`,
      matchPath: `/portfolios/${portfolioId}/universe`,
      sidebarTarget: "universe",
    },
    {
      key: "backtest",
      icon: HistoryIcon,
      title: "Test your strategy",
      description: "Evaluate historical returns, drawdowns, and performance.",
      href: getBacktestHref(portfolioId),
      matchPath: `/portfolios/${portfolioId}/backtest`,
      sidebarTarget: "backtest",
    },
    {
      key: "holdings",
      icon: Box,
      title: "Manage your portfolio",
      description: "Monitor holdings, review allocations, and rebalance.",
      href: `/portfolios/${portfolioId}/holdings`,
      matchPath: `/portfolios/${portfolioId}/holdings`,
      sidebarTarget: "holdings",
    },
  ];
}

function readProgress(userId: number): StepKey[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(getProgressKey(userId));

    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (key): key is StepKey =>
        key === "strategy" ||
        key === "universe" ||
        key === "backtest" ||
        key === "holdings" ||
        key === "explore",
    );
  } catch {
    return [];
  }
}

type PlayzoneWelcomeCardProps = {
  userId: number;
  portfolioId?: number;
  onDismiss: () => void;
};

function PlayzoneWelcomeCard({
  userId,
  portfolioId,
  onDismiss,
}: PlayzoneWelcomeCardProps) {
  const pathname = usePathname();
  const steps = useMemo(() => getGuideSteps(portfolioId), [portfolioId]);
  const [visited, setVisited] = useState<StepKey[]>(() => readProgress(userId));
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    const currentStep = steps.find((step) =>
      pathname.startsWith(step.matchPath),
    );

    if (!currentStep || visited.includes(currentStep.key)) {
      return;
    }

    const next = [...visited, currentStep.key];
    setVisited(next);
    window.localStorage.setItem(getProgressKey(userId), JSON.stringify(next));
  }, [pathname, steps, visited, userId]);

  useEffect(() => {
    return () => setPlayzoneSidebarHighlight(null);
  }, []);

  const allVisited = steps.every((step) => visited.includes(step.key));
  const visitedCount = steps.filter((step) =>
    visited.includes(step.key),
  ).length;

  if (minimized) {
    return (
      <button
        type="button"
        onClick={() => setMinimized(false)}
        aria-label="Open Playzone guide"
        title="Open Playzone guide"
        className="mx-auto flex w-fit items-center gap-2 rounded-full border bg-popover px-3 py-2 text-popover-foreground shadow-lg transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Gamepad2 className="size-4" aria-hidden="true" />
        <span className="text-xs font-medium">Playzone Guide</span>
        {allVisited ? (
          <Check
            className="size-3.5 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
        ) : (
          <span className="text-xs px-2 text-muted-foreground">
            {visitedCount}/{steps.length}
          </span>
        )}
        <ChevronUp
          className="size-3.5 text-muted-foreground"
          aria-hidden="true"
        />
      </button>
    );
  }

  return (
    <div className="mx-auto max-h-[calc(100dvh-2rem)] w-[275px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg border bg-popover p-4 text-popover-foreground shadow-lg">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md">
            <Gamepad2 className="size-4" />
          </span>
          <span className="text-sm font-semibold leading-5">
            Playzone Guide
          </span>
        </div>
        <div className="flex shrink-0 items-start gap-1">
          <button
            type="button"
            onClick={() => {
              setPlayzoneSidebarHighlight(null);
              setMinimized(true);
            }}
            aria-label="Minimize Playzone guide"
            title="Minimize guide"
            className="-mt-1 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ChevronDown className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close Playzone guide"
            title="Close guide"
            className="-mr-1 -mt-1 shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        {portfolioId !== undefined
          ? "Your play portfolio is ready to explore. Experience Stratifyr before signing up"
          : "Explore Stratifyr freely, nothing here touches real money."}
      </p>

      <div className="mt-3 flex flex-col gap-1">
        {steps.map((step) => {
          const Icon = step.icon;
          const isVisited = visited.includes(step.key);

          return (
            <Link
              key={step.key}
              href={step.href}
              onMouseEnter={() =>
                setPlayzoneSidebarHighlight(step.sidebarTarget)
              }
              onMouseLeave={() => setPlayzoneSidebarHighlight(null)}
              onFocus={() => setPlayzoneSidebarHighlight(step.sidebarTarget)}
              onBlur={() => setPlayzoneSidebarHighlight(null)}
              className="group flex items-start gap-2.5 rounded-md border border-transparent px-2 py-2 transition-colors hover:border-border hover:bg-accent/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span
                className={cn(
                  "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md",
                  isVisited
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground group-hover:text-foreground",
                )}
              >
                <Icon className="size-3.5" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-medium leading-4">
                  {step.title}
                </span>
                <span className="block text-[11px] leading-4 text-muted-foreground">
                  {step.description}
                </span>
              </span>
              {isVisited ? (
                <span
                  role="img"
                  aria-label="Visited"
                  className="ml-auto mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                >
                  <Check className="size-3" aria-hidden="true" />
                </span>
              ) : (
                <ChevronRight className="ml-auto mt-0.5 size-3.5 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
              )}
            </Link>
          );
        })}
      </div>

      <p className="mt-3 border-t pt-2.5 text-[11px] leading-4 text-muted-foreground text-center">
        Your Playzone session lasts for 30 minutes
      </p>
    </div>
  );
}

export default function PlayzoneWelcomeToast({
  userId,
  portfolioId,
}: PlayzoneWelcomeToastProps) {
  useEffect(() => {
    const dismissedKey = getDismissedKey(userId);
    let toastId: string | number | undefined;
    let cancelled = false;

    const timer = window.setTimeout(() => {
      if (cancelled || window.localStorage.getItem(dismissedKey)) {
        return;
      }

      toastId = toast.custom(
        (id) => (
          <PlayzoneWelcomeCard
            userId={userId}
            portfolioId={portfolioId}
            onDismiss={() => {
              window.localStorage.setItem(dismissedKey, "true");
              toast.dismiss(id);
            }}
          />
        ),
        {
          id: `playzone-welcome:${userId}`,
          duration: Infinity,
          dismissible: false,
          style: { "--initial-height": "auto" } as CSSProperties,
        },
      );
    }, TOAST_DELAY_MS);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);

      if (toastId !== undefined) {
        toast.dismiss(toastId);
      }
    };
  }, [userId, portfolioId]);

  return null;
}
