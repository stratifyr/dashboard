import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";

type FetchOptions = Omit<RequestInit, "headers"> & { headers?: HeadersInit };

async function coreFetch(
  path: string,
  options: FetchOptions,
  auth: boolean,
): Promise<Response | null> {
  const headers = new Headers(options.headers || {});

  if (auth) {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      redirect("/signin");
    }

    headers.set("Authorization", `Bearer ${token}`);
  }

  const resp = await fetch(`${process.env.API_HOST}${path}`, {
    ...options,
    headers,
  });

  if (auth) {
    if (resp.status === 401) {
      redirect("/signin");
    }

    if (resp.status === 404) {
      notFound();
    }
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

  return resp;
}

async function unwrapData<T>(resp: Response | null): Promise<T | null> {
  if (resp === null) {
    return null;
  }

  const text = await resp.text();

  if (!text) {
    return null;
  }

  return JSON.parse(text).data;
}

export async function serverFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T | null> {
  const resp = await coreFetch(path, options, true);

  return await unwrapData<T>(resp);
}

export async function publicServerFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T | null> {
  const resp = await coreFetch(path, options, false);

  return await unwrapData<T>(resp);
}

export async function serverFetchFile(
  path: string,
  options: FetchOptions = {},
): Promise<ArrayBuffer | null> {
  const resp = await coreFetch(path, options, true);

  if (resp === null) {
    return null;
  }

  return await resp.arrayBuffer();
}
