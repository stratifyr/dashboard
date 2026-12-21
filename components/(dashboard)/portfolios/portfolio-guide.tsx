"use client";

import { useEffect, useMemo, useState } from "react";

import { Box, Brain, Briefcase, Globe, HistoryIcon } from "lucide-react";

import { useGuideProgress } from "@/lib/hooks/use-guide-progress";
import { getBacktestHref } from "@/lib/utils";

import { GuideCard, type GuideStep } from "@/components/(dashboard)/guide-card";

export default function PortfolioGuide() {
  const [guide, setGuide] = useState<PortfolioGuideInfo | null>(null);

  useEffect(() => {
    const sync = () => setGuide(readPendingPortfolioGuide());

    sync();
    window.addEventListener(PENDING_GUIDE_EVENT, sync);

    return () => window.removeEventListener(PENDING_GUIDE_EVENT, sync);
  }, []);

  if (!guide) {
    return null;
  }

  return (
    <PortfolioGuideCard
      key={guide.portfolioId}
      portfolioId={guide.portfolioId}
      portfolioName={guide.portfolioName}
      onDismiss={dismissPortfolioGuide}
    />
  );
}

const PENDING_GUIDE_KEY = "portfolio-guide-pending";
const PENDING_GUIDE_EVENT = "portfolio-guide:change";

type PortfolioGuideInfo = {
  portfolioId: number;
  portfolioName?: string;
};

function readPendingPortfolioGuide(): PortfolioGuideInfo | null {
  try {
    const raw = window.localStorage.getItem(PENDING_GUIDE_KEY);

    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);

    if (typeof parsed !== "object" || parsed === null) {
      return null;
    }

    const { portfolioId, portfolioName } = parsed as Record<string, unknown>;

    if (typeof portfolioId !== "number") {
      return null;
    }

    return {
      portfolioId,
      portfolioName:
        typeof portfolioName === "string" ? portfolioName : undefined,
    };
  } catch {
    return null;
  }
}

function notifyPendingGuideChange() {
  window.dispatchEvent(new Event(PENDING_GUIDE_EVENT));
}

export function showPortfolioGuide(guide: PortfolioGuideInfo) {
  try {
    window.localStorage.setItem(PENDING_GUIDE_KEY, JSON.stringify(guide));
  } catch {
    // Ignore storage failures.
  }

  notifyPendingGuideChange();
}

function removeStorageKeys(...keys: string[]) {
  try {
    keys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage failures.
  }
}

function getProgressKey(portfolioId: number) {
  return `portfolio-guide-progress:${portfolioId}`;
}

function dismissPortfolioGuide() {
  removeStorageKeys(PENDING_GUIDE_KEY);
  notifyPendingGuideChange();
}

export function clearPortfolioGuide(portfolioId: number) {
  const pendingGuide = readPendingPortfolioGuide();

  if (pendingGuide && pendingGuide.portfolioId !== portfolioId) {
    return;
  }

  removeStorageKeys(PENDING_GUIDE_KEY, getProgressKey(portfolioId));
  notifyPendingGuideChange();
}

function getGuideSteps(portfolioId: number): GuideStep[] {
  return [
    {
      key: "strategy",
      icon: Brain,
      title: "Edit your strategy",
      description: "Adjust ranking metrics, weights as you prefer",
      href: `/portfolios/${portfolioId}/strategy`,
      matchPath: `/portfolios/${portfolioId}/strategy`,
      sidebarTarget: "strategy",
    },
    {
      key: "universe",
      icon: Globe,
      title: "Explore the rankings",
      description: "See which securities qualify, how they rank",
      href: `/portfolios/${portfolioId}/universe`,
      matchPath: `/portfolios/${portfolioId}/universe`,
      sidebarTarget: "universe",
    },
    {
      key: "backtest",
      icon: HistoryIcon,
      title: "Backtest your strategy",
      description: "Evaluate historical returns, drawdowns, and risk.",
      href: getBacktestHref(portfolioId),
      matchPath: `/portfolios/${portfolioId}/backtest`,
      sidebarTarget: "backtest",
    },
    {
      key: "holdings",
      icon: Box,
      title: "Add your holdings",
      description: "Add stocks from your rankings, and build your portfolio.",
      href: `/portfolios/${portfolioId}/holdings`,
      matchPath: `/portfolios/${portfolioId}/holdings`,
      sidebarTarget: "holdings",
    },
  ];
}

type PortfolioGuideCardProps = {
  portfolioId: number;
  portfolioName?: string;
  onDismiss: () => void;
};

function PortfolioGuideCard({
  portfolioId,
  portfolioName,
  onDismiss,
}: PortfolioGuideCardProps) {
  const steps = useMemo(() => getGuideSteps(portfolioId), [portfolioId]);
  const visited = useGuideProgress(steps, getProgressKey(portfolioId));

  return (
    <GuideCard
      title="Portfolio Guide"
      icon={Briefcase}
      description={
        portfolioName
          ? `We've randomly assigned a strategy to get you started. It is not an investment recommendation. Review and customize it before investing.`
          : "Your portfolio is ready. A random strategy was assigned so you can start exploring — it is not a recommendation. Review and edit it before you invest."
      }
      steps={steps}
      visited={visited}
      footer="Keep your portfolio aligned with your strategy by reviewing and rebalancing regularly."
      onDismiss={onDismiss}
    />
  );
}
