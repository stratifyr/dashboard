"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import PortfolioSummaryCard, {
  type PortfolioSummaryCardProps,
} from "@/components/dashboard/portfolio-summary-card";
import type { ColorMetric } from "@/components/dashboard/holdings-treemap";

type PortfolioSummaryContextValue = {
  colorMetric: ColorMetric;
  setColorMetric: Dispatch<SetStateAction<ColorMetric>>;
};

const PortfolioSummaryContext =
  createContext<PortfolioSummaryContextValue | null>(null);

export function usePortfolioSummary() {
  const context = useContext(PortfolioSummaryContext);

  if (!context) {
    throw new Error(
      "usePortfolioSummary must be used within PortfolioSummaryProvider.",
    );
  }

  return context;
}

type PortfolioSummaryProviderProps = PortfolioSummaryCardProps & {
  children: ReactNode;
};

export default function PortfolioSummaryProvider({
  children,
  ...cardProps
}: PortfolioSummaryProviderProps) {
  const [colorMetric, setColorMetric] = useState<ColorMetric>("total");

  return (
    <PortfolioSummaryContext.Provider value={{ colorMetric, setColorMetric }}>
      <PortfolioSummaryCard {...cardProps} colorMetric={colorMetric} />
      {children}
    </PortfolioSummaryContext.Provider>
  );
}
