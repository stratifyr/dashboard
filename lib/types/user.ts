export type User = {
  id: number;
  name: string;
  userName: string;
  email?: string;
  role: "SUPER_ADMIN" | "ADMIN" | "PLAY" | "MEMBER";
  createdAt: string;
  updatedAt: string;
};
