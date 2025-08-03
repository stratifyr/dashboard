export type User = {
  id: number;
  name: string;
  userName: string;
  email?: string;
  role: "ADMIN" | "PLAY" | "MEMBER";
  plan: {
    name: string;
    tier: number;
    details: {
      maxPortfolios: number;
      securitiesCount: number;
      metricsCount: number;
    };
    features: string[];
  };
  createdAt: string;
};
