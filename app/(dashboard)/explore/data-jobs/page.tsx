import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getJobTypes } from "@/lib/api/job-types";
import { getJobs } from "@/lib/api/jobs";
import { getUser } from "@/lib/api/me";

import { JobsTable } from "@/components/(dashboard)/explore/data-jobs/jobs-table";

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
