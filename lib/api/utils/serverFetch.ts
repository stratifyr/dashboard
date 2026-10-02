import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

export async function serverFetch<T>(
  path: string,
  options: Omit<RequestInit, "headers"> & { headers?: HeadersInit } = {},
): Promise<T | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    redirect("/login");
  }

  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${token}`);

  const resp = await fetch(`${process.env.API_HOST}${path}`, {
    ...options,
    headers,
  });

  if (resp.status === 401) {
    redirect("/login");
  }

  if (resp.status === 404) {
    notFound();
  }

  if (!resp.ok) {
    let errorMessage = `something went wrong!`;
    try {
      const errorData = await resp.json();
      if (errorData?.error?.message) {
        errorMessage = errorData.error.message;
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(errorMessage);
  }

  if (resp.status === 204) {
    return null;
  }

  const res = await resp.json();

  return res.data;
}

export async function serverFetchFile(
  path: string,
  options: Omit<RequestInit, "headers"> & { headers?: HeadersInit } = {},
): Promise<ArrayBuffer | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) {
    redirect("/login");
  }

  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${token}`);

  const resp = await fetch(`${process.env.API_HOST}${path}`, {
    ...options,
    headers,
  });

  if (resp.status === 401) {
    redirect("/login");
  }

  if (resp.status === 404) {
    notFound();
  }

  if (!resp.ok) {
    let errorMessage = `something went wrong!`;
    try {
      const errorData = await resp.json();
      if (errorData?.error?.message) {
        errorMessage = errorData.error.message;
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(errorMessage);
  }

  return await resp.arrayBuffer();
}
