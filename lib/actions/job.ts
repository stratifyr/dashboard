"use server";

import { revalidatePath } from "next/cache";

import { deleteJob, postJob } from "@/lib/api/jobs";

import { FormState } from "@/lib/types/form-state";

export async function createJob(
  prevState: FormState,
  formData: FormData,
  job: string,
): Promise<FormState> {
  try {
    await postJob({
      type: job,
    });
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  revalidatePath(`/explore/data-jobs`, "layout");

  return { success: true };
}

export async function removeJob(
  prevState: FormState,
  formData: FormData,
  jobId: number,
): Promise<FormState> {
  try {
    await deleteJob(jobId);
  } catch (error) {
    return {
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }

  revalidatePath(`/explore/data-jobs`, "layout");
  return { success: true };
}
