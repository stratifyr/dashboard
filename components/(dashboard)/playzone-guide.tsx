"use client";

import { useEffect, useMemo, useState } from "react";

import { Box, Brain, Gamepad2, Globe, HistoryIcon } from "lucide-react";

import { useGuideProgress } from "@/lib/hooks/use-guide-progress";
import { getBacktestHref } from "@/lib/utils";

import { GuideCard, type GuideStep } from "@/components/(dashboard)/guide-card";

type PlayzoneGuideProps = {
  userId: number;
  portfolioId?: number;
};

export default function PlayzoneGuide({
  userId,
  portfolioId,
}: PlayzoneGuideProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(getDismissedKey(userId))) {
      return;
    }

    const timer = window.setTimeout(() => setVisible(true), SHOW_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [userId]);

  if (!visible) {
    return null;
  }

  return (
    <PlayzoneGuideCard
      userId={userId}
      portfolioId={portfolioId}
      onDismiss={() => {
        window.localStorage.setItem(getDismissedKey(userId), "true");
        setVisible(false);
      }}
    />
  );
}

const SHOW_DELAY_MS = 450;

function getDismissedKey(userId: number) {
  return `playzone-dismissed:${userId}`;
}

function getProgressKey(userId: number) {
  return `playzone-progress:${userId}`;
}

function getGuideSteps(portfolioId: number): GuideStep[] {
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

type PlayzoneGuideCardProps = {
  userId: number;
  portfolioId?: number;
  onDismiss: () => void;
};

function PlayzoneGuideCard({
  userId,
  portfolioId,
  onDismiss,
}: PlayzoneGuideCardProps) {
  const steps = useMemo(
    () => (portfolioId ? getGuideSteps(portfolioId) : []),
    [portfolioId],
  );
  const visited = useGuideProgress(steps, getProgressKey(userId));

  return (
    <GuideCard
      title="Playzone Guide"
      icon={Gamepad2}
      description={
        portfolioId !== undefined
          ? "Your play portfolio is ready to explore. Experience Stratifyr before signing up"
          : "Explore Stratifyr freely, nothing here touches real money."
      }
      steps={steps}
      visited={visited}
      footer="Your Playzone session lasts for 30 minutes"
      onDismiss={onDismiss}
    />
  );
}
