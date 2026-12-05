/* Thin HTTP client. One function per HTTP method. */
import { API_BASE_URL, API_PATHS } from "./paths";
/* Token expired callback */
let onTokenExpired: (() => void) | null = null;
export function setTokenExpiredCallback(callback: () => void) {
    onTokenExpired = callback;
}
/* Parse JWT payload and check expiration client-side */
function isTokenExpired(token: string): boolean {
    try {
        const parts = token.split(".");
        if (parts.length !== 3) return true;
        const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
        if (!payload.exp) return false;
        // exp is in seconds, Date.now() is in milliseconds
        return Date.now() >= payload.exp * 1000;
    } catch {
        return true;
    }
}
/* Check if token is expired */
async function checkTokenExpired(): Promise<boolean> {
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (!token) return false;
    if (isTokenExpired(token)) {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_username");
        if (onTokenExpired) {
            onTokenExpired();
        }
        return true;
    }
    return false;
}
/* Generic request helper. Throws on non-2xx. */
async function request<T>(
    path: string,
    init?: RequestInit,
): Promise<T | null> {
    const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;
    // Check token expiration before request
    if (path !== API_PATHS.auth.login && path !== API_PATHS.auth.register) {
        const expired = await checkTokenExpired();
        if (expired) {
            throw new Error("Token expired");
        }
    }
    // Get token from localStorage if available
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(init?.headers as Record<string, string> ?? {}),
    };
    // Add Authorization header if token exists
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    const res = await fetch(url, {
        ...init,
        headers,
        cache: "no-store",
    });
    if (!res.ok) {
        /* 401: token invalid or expired, clear storage and notify */
        if (res.status === 401) {
            localStorage.removeItem("auth_token");
            localStorage.removeItem("auth_username");
            if (onTokenExpired) {
                onTokenExpired();
            }
            throw new Error("Unauthorized: token invalid or expired");
        }
        /* 404 returns null so callers can treat "not found" as empty. */
        if (res.status === 404) return null;
        const text = await res.text().catch(() => "");
        throw new Error(
            `Request failed: ${res.status} ${res.statusText} ${text}`,
        );
    }
    /* 204 / empty body -> null */
    if (res.status === 204) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) {
        /* Some endpoints return plain text / booleans; try json, fallback to text. */
        const text = await res.text();
        if (text === "") return null;
        try {
            return JSON.parse(text) as T;
        } catch {
            return text as unknown as T;
        }
    }
    return (await res.json()) as T;
}
/* ----- HTTP method ----- */
export function get<T>(path: string): Promise<T | null> {
    return request<T>(path, { method: "GET" });
}
export function post<T, B = unknown>(path: string, body?: B): Promise<T | null> {
    return request<T>(path, {
        method: "POST",
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}
export function put<T, B = unknown>(path: string, body?: B): Promise<T | null> {
    return request<T>(path, {
        method: "PUT",
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}
export function del<T>(path: string): Promise<T | null> {
    return request<T>(path, { method: "DELETE" });
}
export function withQuery(
    path: string,
    query: Record<string, string | number | boolean | undefined | null>,
): string {
    const params = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
        if (v !== undefined && v !== null) params.append(k, String(v));
    });
    const qs = params.toString();
    return qs ? `${path}?${qs}` : path;
}