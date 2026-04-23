export type BackTest = {
  startDate: string;
  endDate: string;
  trades: number;
  tradeDays: number;
  stt: string;
  investment: string;
  value: string;
  pl: string;
  benchMarks: BenchMark[];
  snapshots: SnapShot[];
};

export type BenchMark = {
  name: string;
  symbol: string;
  quantity: number;
  invested: string;
  value: string;
  pl: string;
};

export type SnapShot = {
  date: string;
  cashBalance: string;
  stt: string;
  invested: string;
  value: string;
  pl: string;
  benchMarks: BenchMark[];
};

export type BackTestCreate = {
  universeId: number;
  strategyId: number;
  rebalanceInterval: number;
  noOfHoldings: number;
  buffer: number;
  startDate: string;
  endDate: string;
};
