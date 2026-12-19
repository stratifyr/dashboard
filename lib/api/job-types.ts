import { serverFetch } from "@/lib/api/utils/serverFetch";

export async function getJobTypes(): Promise<string[] | null> {
  return await serverFetch("/job-types", {
    method: "GET",
  });
}
