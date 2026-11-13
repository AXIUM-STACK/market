import { NextRequest, NextResponse } from "next/server";

const TARGET_API = (
  process.env.NEXT_PUBLIC_API_URL || "https://axium-market-api-ziv2-puce.vercel.app"
).replace(/\/+$/, "");

async function proxyHandler(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;
  const targetPath = "/" + (path || []).join("/");
  const url = new URL(req.url);
  const search = url.search;
  const destinationUrl = `${TARGET_API}${targetPath}${search}`;

  const headers = new Headers();
  req.headers.forEach((value, key) => {
    // Filtrer les headers d'hôte ou de connexion qui interfèrent avec le proxy
    if (!["host", "connection", "content-length"].includes(key.toLowerCase())) {
      headers.set(key, value);
    }
  });

  try {
    let body: BodyInit | undefined = undefined;
    if (!["GET", "HEAD"].includes(req.method)) {
      body = await req.arrayBuffer();
    }

    const response = await fetch(destinationUrl, {
      method: req.method,
      headers,
      body,
      redirect: "follow",
    });

    const responseHeaders = new Headers();
    response.headers.forEach((value, key) => {
      if (
        !["content-encoding", "content-length", "transfer-encoding"].includes(
          key.toLowerCase()
        )
      ) {
        responseHeaders.set(key, value);
      }
    });

    responseHeaders.set("Access-Control-Allow-Origin", "*");
    responseHeaders.set(
      "Access-Control-Allow-Methods",
      "GET, POST, PUT, PATCH, DELETE, OPTIONS"
    );
    responseHeaders.set("Access-Control-Allow-Headers", "*");

    const data = await response.arrayBuffer();

    return new NextResponse(data, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });
  } catch (error: any) {
    console.error("Erreur de proxy vers l'API FastAPI:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Erreur de connexion avec le serveur FastAPI",
        code: "PROXY_ERROR",
      },
      { status: 502 }
    );
  }
}

export const GET = proxyHandler;
export const POST = proxyHandler;
export const PUT = proxyHandler;
export const PATCH = proxyHandler;
export const DELETE = proxyHandler;
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "*",
    },
  });
}
