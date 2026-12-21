import { notFound } from "next/navigation";

import { getUser } from "@/lib/api/me";
import { getJobs } from "@/lib/api/jobs";

import { JobsTable } from "@/components/(dashboard)/explore/data-jobs/jobs-table";
import { getJobTypes } from "@/lib/api/job-types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Jobs",
  description: "Market data job runs and their status",
};

export default async function Page() {
  const user = await getUser();
  if (!user || user.role !== "ADMIN") {
    notFound();
  }

  const jobs = await getJobs();
  const jobTypes = await getJobTypes();

  if (!jobs || !jobTypes) {
    notFound();
  }

  return <JobsTable jobs={jobTypes} data={jobs} />;
}
