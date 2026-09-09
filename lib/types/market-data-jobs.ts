export type MarketDataJob = {
  id: number;
  type: string;
  status: "CREATED" | "COMPLETED" | "FAILED";
  logs: MarketDataJobLogs | null;
  createdAt: string;
  updatedAt: string;
};

export type MarketDataJobLogs = {
  job: string;
  meta: {
    start_time: string;
    end_time: string;
  };
  errors: string[];
  success: string[];
};

export type MarketDataJobCreate = {
  type: string;
};
