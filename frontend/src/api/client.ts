const API_BASE_PATH = "/api";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_PATH}${path}`);

  if (!response.ok) {
    throw new ApiError(response.status, `GET ${path} failed`);
  }

  return response.json() as Promise<T>;
}
