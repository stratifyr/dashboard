export type User = {
  id: number;
  name: string;
  userName: string;
  role: "ADMIN" | "PLAY" | "MEMBER";
  createdAt: string;
};
