"use client";

import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";

import type { ColorMetric } from "@/components/(dashboard)/portfolios/treemap/holdings-treemap";

type PortfolioSummaryContextValue = {
  colorMetric: ColorMetric;
  setColorMetric: Dispatch<SetStateAction<ColorMetric>>;
};

const PortfolioSummaryContext =
  createContext<PortfolioSummaryContextValue | null>(null);

type PortfolioSummaryProviderProps = {
  children: ReactNode;
};

export default function PortfolioSummaryProvider({
  children,
}: PortfolioSummaryProviderProps) {
  const [colorMetric, setColorMetric] = useState<ColorMetric>("total");

  return (
    <PortfolioSummaryContext.Provider value={{ colorMetric, setColorMetric }}>
      {children}
    </PortfolioSummaryContext.Provider>
  );
}

export function usePortfolioSummary() {
  const context = useContext(PortfolioSummaryContext);

  if (!context) {
    throw new Error(
      "usePortfolioSummary must be used within PortfolioSummaryProvider.",
    );
  }

  return context;
}
