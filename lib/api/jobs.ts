import { serverFetch } from "@/lib/api/utils/serverFetch";

import { Job, JobCreate } from "@/lib/types/jobs";

export async function getJobs(): Promise<Job[] | null> {
  return await serverFetch("/jobs?page=1&perPage=1000", { method: "GET" });
}

export async function postJob(payload: JobCreate): Promise<Job | null> {
  return await serverFetch(`/jobs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
}

export async function deleteJob(id: number): Promise<void | null> {
  return await serverFetch(`/jobs/${id}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
  });
}
