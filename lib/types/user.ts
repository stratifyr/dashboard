import { UserBroker } from "@/lib/types/user-broker";

export type User = {
  id: number;
  name: string;
  userName: string;
  email?: string;
  role: "SUPER_ADMIN" | "ADMIN" | "PLAY" | "MEMBER";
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
  userBrokers: UserBroker[] | null;
  createdAt: string;
};
