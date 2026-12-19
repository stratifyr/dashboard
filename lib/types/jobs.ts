export type Job = {
  id: number;
  type: string;
  status: "CREATED" | "COMPLETED" | "FAILED";
  logs: JobLogs | null;
  createdAt: string;
  updatedAt: string;
};

export type JobLogs = {
  job: string;
  meta: {
    start_time: string;
    end_time: string;
  };
  errors: string[];
  success: string[];
};

export type JobCreate = {
  type: string;
};
