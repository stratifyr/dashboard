export class ClientFetch {
  async fetch<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
    const res = await fetch(input, {
      ...init,
      credentials: 'include',
    });

    if (res.status === 401) {
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      return Promise.reject(new Error('Unauthorized'));
    }

    if (!res.ok) {
      let errorMessage = 'API Error';
      try {
        const errorData = await res.json();
        if (errorData?.error?.message) {
          errorMessage = errorData.error.message;
        }
      } catch {
        // ignore JSON parse errors
      }
      return Promise.reject(new Error(errorMessage));
    }

    return res.json();
  }
}

export const clientFetch = new ClientFetch();
