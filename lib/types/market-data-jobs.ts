export type MarketDataJob = {
  id: number;
  type:
    | "LOAD_LTP"
    | "LOAD_SECURITY_STATS"
    | "BACKFILL_SECURITY_STATS"
    | "LOAD_INDICES"
    | "LOAD_VOLUME"
    | "LOAD_FREE_FLOAT_SHARES";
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
