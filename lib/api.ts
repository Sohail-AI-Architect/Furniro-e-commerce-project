export const API_BASE_URL =
  (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

type ApiOptions = RequestInit & { token?: string | null };

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { token, headers, ...rest } = options;
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  let res: Response;
  try {
    res = await fetch(url, {
      ...rest,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(headers || {}),
      },
    });
  } catch {
    throw new ApiError(0, "Unable to reach the server. Please make sure the backend is running and try again.");
  }

  const contentType = res.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const body = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null);

  if (!res.ok) {
    let detail = `Request failed (${res.status}).`;
    if (body && typeof body === "object" && "detail" in body) {
      const d = (body as { detail?: unknown }).detail;
      if (typeof d === "string") detail = d;
      else if (Array.isArray(d) && d.length > 0) {
        // pydantic validation errors
        const first = d[0] as { msg?: string };
        detail = typeof first?.msg === "string" ? first.msg : detail;
      }
    } else if (typeof body === "string" && body.trim()) {
      detail = body;
    }
    throw new ApiError(res.status, detail);
  }

  return body as T;
}
