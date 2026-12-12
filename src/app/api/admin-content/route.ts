export const dynamic = "force-dynamic";

// Proxy to the Enquiries / Gallery / Settings PHP API.
async function proxyRequest(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action") ?? "";

  try {
    const url = `https://api1.digitrixmedia.com/KASHEDI/api/admin-content-api.php?action=${encodeURIComponent(action)}`;
    const headers = new Headers();
    headers.set("content-type", request.headers.get("content-type") ?? "application/json");

    const options: RequestInit = { method: request.method, headers, cache: "no-store" };
    if (request.method !== "GET" && request.method !== "HEAD") {
      options.body = await request.arrayBuffer();
    }

    const response = await fetch(url, options);
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return Response.json({ success: false, error: `Server returned an invalid response (${response.status})` }, { status: 502 });
    }
    return Response.json(data, { status: response.status, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("admin-content API error:", error);
    return Response.json({ success: false, error: "Could not reach the server" }, { status: 502 });
  }
}

export async function GET(request: Request) {
  return proxyRequest(request);
}

export async function POST(request: Request) {
  return proxyRequest(request);
}
