// Proxy to PHP API during development
async function proxyRequest(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const method = request.method;

  try {
    const url = `https://api1.digitrixmedia.com/KASHEDI/api/progress-api.php?action=${action}`;

    const fetchOptions: RequestInit = {
      method,
      headers: request.headers,
    };

    if (method !== "GET" && method !== "HEAD") {
      fetchOptions.body = await request.text();
    }

    const response = await fetch(url, fetchOptions);
    const data = await response.json();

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
