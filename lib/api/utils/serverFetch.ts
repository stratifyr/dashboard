import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';

export async function serverFetch<T>(
  path: string,
  options: Omit<RequestInit, 'headers'> & { headers?: HeadersInit } = {}
): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    redirect('/login');
  }

  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);

  const resp = await fetch(`${process.env.NEXT_PUBLIC_API_HOST}${path}`, {
    ...options,
    headers,
  });

  if (resp.status === 401) {
    redirect('/login')
  }

  if (!resp.ok) {
    let errorMessage = `something went wrong!`
    try {
      const errorData = await resp.json()
      if (errorData?.error?.message) {
        errorMessage = errorData.error.message
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(errorMessage)
  }

  const res = await resp.json()

  return res.data;
}
