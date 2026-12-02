const API_BASE_PATH = "/api";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export class NetworkError extends Error {}

export function assertOnline() {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    throw new NetworkError("Offline");
  }
}

export function isNetworkError(error: unknown): boolean {
  return error instanceof NetworkError || error instanceof TypeError;
}

export async function getJson<T>(
  path: string,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`${API_BASE_PATH}${path}`, { signal });

  if (!response.ok) {
    throw new ApiError(response.status, `GET ${path} failed`);
  }

  return response.json() as Promise<T>;
}

export async function postJson<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const response = await fetch(`${API_BASE_PATH}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    throw new ApiError(response.status, `POST ${path} failed`);
  }

  return response.json() as Promise<T>;
}
