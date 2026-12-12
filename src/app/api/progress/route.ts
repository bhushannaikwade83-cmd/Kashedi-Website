export const dynamic = "force-dynamic";

// Proxy to PHP API during development
async function proxyRequest(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const method = request.method;

  try {
    const url = `https://api1.digitrixmedia.com/KASHEDI/api/progress-api.php?action=${action}`;

    const headers = new Headers();
    const contentType = request.headers.get("content-type");
    if (contentType) headers.set("content-type", contentType);

    const fetchOptions: RequestInit = { method, headers, cache: "no-store" };

    // Forward raw bytes so multipart (photo/video) uploads are not corrupted
    if (method !== "GET" && method !== "HEAD") {
      fetchOptions.body = await request.arrayBuffer();
    }

    const response = await fetch(url, fetchOptions);
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return Response.json({ error: `Server returned an invalid response (${response.status})`, success: false }, { status: 502 });
    }

    return Response.json(data, { status: response.status });
  } catch (error) {
    console.error("API Error:", error);
    return Response.json({ error: "Failed to fetch data", success: false }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return proxyRequest(request);
}

export async function POST(request: Request) {
  return proxyRequest(request);
}
