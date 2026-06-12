import "server-only";

/** FastAPI base URL — server-only, never exposed to the browser. */
export function getInternalApiUrl(): string {
  return (
    process.env.INTERNAL_API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "http://localhost:8000"
  );
}

function requireInternalApiSecret(): string {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) {
    throw new Error("INTERNAL_API_SECRET is not configured");
  }
  return secret;
}

/** Headers for trusted server-to-FastAPI calls (BFF proxy, RSC, sync-user). */
export function internalApiHeaders(userEmail?: string): HeadersInit {
  const headers: Record<string, string> = {
    "x-internal-api-secret": requireInternalApiSecret(),
  };
  if (userEmail) {
    headers["x-user-email"] = userEmail;
  }
  return headers;
}
