import type { ApiErrorDetail, ApiErrorResponse, ApiResponse } from "@/types/api";

export class ApiRequestError extends Error {
  statusCode: number;
  errors: ApiErrorDetail[];

  constructor(
    message: string,
    statusCode = 500,
    errors: ApiErrorDetail[] = [],
  ) {
    super(message);
    this.name = "ApiRequestError";
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

interface FetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  isAuthRoute?: boolean;
}

export async function apiFetch<T>(
  path: string,
  options: FetchOptions = {},
): Promise<ApiResponse<T>> {
  const { body, isAuthRoute = false, headers, ...rest } = options;
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const url = isAuthRoute ? `/api${cleanPath}` : `/api/proxy${cleanPath}`;

  const res = await fetch(url, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "include",
  });

  const payload = (await res.json().catch(() => null)) as
    | ApiResponse<T>
    | ApiErrorResponse
    | null;

  if (!res.ok || !payload || !payload.success) {
    const errPayload = payload as ApiErrorResponse | null;
    const firstFieldMsg = errPayload?.errors?.[0]?.message;
    const message =
      errPayload?.message === "Validation failed" && firstFieldMsg
        ? `${errPayload.message}: ${firstFieldMsg}`
        : errPayload?.message || `Request failed with status ${res.status}`;

    throw new ApiRequestError(
      message,
      errPayload?.statusCode ?? res.status,
      errPayload?.errors ?? [],
    );
  }

  return payload;
}
