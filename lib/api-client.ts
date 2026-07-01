// lib/api-client.ts
// Thin fetch wrapper — throw Error jika response tidak ok

type ApiResponse<T> = {
  success: true;
  data: T;
  message?: string;
} | {
  success: false;
  error: string;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function apiFetch<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const json: ApiResponse<T> = await res.json();

  if (!res.ok || !json.success) {
    throw new ApiError(
      res.status,
      (json as { success: false; error: string }).error ?? "Terjadi kesalahan",
    );
  }

  return (json as { success: true; data: T }).data;
}

export const apiClient = {
  get: <T>(url: string) => apiFetch<T>(url),

  post: <T>(url: string, body: unknown) =>
    apiFetch<T>(url, { method: "POST", body: JSON.stringify(body) }),

  patch: <T>(url: string, body: unknown) =>
    apiFetch<T>(url, { method: "PATCH", body: JSON.stringify(body) }),

  delete: <T>(url: string) =>
    apiFetch<T>(url, { method: "DELETE" }),
};