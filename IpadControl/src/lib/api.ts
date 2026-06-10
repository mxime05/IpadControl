/**
 * Tiny typed wrapper around fetch.
 *
 * Usage:
 *   const user = await callApi<{ name: string }>("https://api.example.com/me");
 *   console.log(user.name);
 *
 * See docs/api-usage.txt for the full guide.
 */

export type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Plain object — automatically JSON.stringified. */
  body?: unknown;
  /** Extra headers (Content-Type: application/json is added automatically when body is set). */
  headers?: Record<string, string>;
  /** Query string params. */
  query?: Record<string, string | number | boolean | undefined | null>;
  /** Abort after N ms. Default: 15000. */
  timeoutMs?: number;
  /** AbortSignal from the caller (e.g. React effect cleanup). */
  signal?: AbortSignal;
};

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

/**
 * Make an HTTP request and return the parsed JSON response.
 * Throws ApiError on non-2xx responses (with status + parsed body).
 */
export async function callApi<T = unknown>(url: string, opts: ApiOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    headers = {},
    query,
    timeoutMs = 15000,
    signal,
  } = opts;

  // Build final URL with query params
  let finalUrl = url;
  if (query) {
    const usp = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) usp.append(k, String(v));
    }
    const qs = usp.toString();
    if (qs) finalUrl += (url.includes("?") ? "&" : "?") + qs;
  }

  // Timeout via AbortController, merged with the optional external signal
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  if (signal) {
    if (signal.aborted) ctrl.abort();
    else signal.addEventListener("abort", () => ctrl.abort(), { once: true });
  }

  const finalHeaders: Record<string, string> = { Accept: "application/json", ...headers };
  let finalBody: BodyInit | undefined;
  if (body !== undefined) {
    if (typeof body === "string" || body instanceof FormData || body instanceof Blob) {
      finalBody = body as BodyInit;
    } else {
      finalBody = JSON.stringify(body);
      finalHeaders["Content-Type"] = finalHeaders["Content-Type"] ?? "application/json";
    }
  }

  let res: Response;
  try {
    res = await fetch(finalUrl, {
      method,
      headers: finalHeaders,
      body: finalBody,
      signal: ctrl.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if ((err as Error).name === "AbortError") {
      throw new ApiError("Request timed out or was aborted", 0, null);
    }
    throw new ApiError(`Network error: ${(err as Error).message}`, 0, null);
  }
  clearTimeout(timer);

  // Parse response (json if possible, otherwise text)
  const contentType = res.headers.get("content-type") ?? "";
  let parsed: unknown = null;
  if (res.status !== 204) {
    if (contentType.includes("application/json")) {
      parsed = await res.json().catch(() => null);
    } else {
      parsed = await res.text().catch(() => null);
    }
  }

  if (!res.ok) {
    throw new ApiError(`HTTP ${res.status} ${res.statusText}`, res.status, parsed);
  }
  return parsed as T;
}