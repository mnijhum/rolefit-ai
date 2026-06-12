import { NextRequest, NextResponse } from "next/server";

import { auth } from "@/auth";
import { getInternalApiUrl, internalApiHeaders } from "@/lib/internal-api";

type RouteContext = { params: Promise<{ path: string[] }> };

async function proxyToFastApi(req: NextRequest, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.email) {
    return NextResponse.json({ detail: "Not authenticated" }, { status: 401 });
  }

  const { path } = await context.params;
  const targetPath = path.join("/");
  const targetUrl = new URL(`${getInternalApiUrl()}/${targetPath}`);

  req.nextUrl.searchParams.forEach((value, key) => {
    targetUrl.searchParams.set(key, value);
  });

  const forwardHeaders = new Headers();
  try {
    for (const [key, value] of Object.entries(
      internalApiHeaders(session.user.email) as Record<string, string>,
    )) {
      forwardHeaders.set(key, value);
    }
  } catch {
    return NextResponse.json(
      { detail: "Server misconfiguration: INTERNAL_API_SECRET is not set." },
      { status: 503 },
    );
  }
  const contentType = req.headers.get("content-type");
  if (contentType) {
    forwardHeaders.set("content-type", contentType);
  }

  let body: ArrayBuffer | undefined;
  if (req.method !== "GET" && req.method !== "HEAD") {
    const raw = await req.arrayBuffer();
    if (raw.byteLength > 0) {
      body = raw;
    }
  }

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl.toString(), {
      method: req.method,
      headers: forwardHeaders,
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { detail: "Could not reach the backend. Make sure the API is running." },
      { status: 502 },
    );
  }

  const responseBody = await upstream.arrayBuffer();
  const responseHeaders = new Headers();
  const upstreamType = upstream.headers.get("content-type");
  if (upstreamType) {
    responseHeaders.set("content-type", upstreamType);
  }

  return new NextResponse(responseBody, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export async function GET(req: NextRequest, context: RouteContext) {
  return proxyToFastApi(req, context);
}

export async function POST(req: NextRequest, context: RouteContext) {
  return proxyToFastApi(req, context);
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return proxyToFastApi(req, context);
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  return proxyToFastApi(req, context);
}
