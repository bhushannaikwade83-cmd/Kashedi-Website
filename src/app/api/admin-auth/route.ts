export const dynamic = "force-dynamic";

// Proxy to Admin Auth PHP API with development fallback
async function proxyRequest(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const method = request.method;

  // Read body once early for both proxy and fallback
  let bodyText = "";
  if (method !== "GET" && method !== "HEAD") {
    bodyText = await request.text();
  }

  try {
    const url = `https://api1.digitrixmedia.com/KASHEDI/api/admin-auth-api.php?action=${action}`;

    const fetchOptions: RequestInit = {
      method,
      headers: request.headers,
    };

    if (bodyText) {
      fetchOptions.body = bodyText;
    }

    const response = await fetch(url, fetchOptions);
    const text = await response.text();
    const data = JSON.parse(text);
    return Response.json(data, { status: response.status });
  } catch (error) {
    console.error("Auth API Error:", error);

    // Development mode fallback
    if (process.env.NODE_ENV === "development" && action === "login" && method === "POST") {
      try {
        const data = JSON.parse(bodyText) as { username: string; password: string };

        // Test credentials for development
        if (data.username === "admin@gmail.com" && data.password === "admin@1234") {
          return Response.json({
            success: true,
            token: "dev-token-" + Math.random().toString(36).substring(7),
            username: "admin@gmail.com",
            email: "admin@gmail.com",
            message: "Login successful (development mode)",
          }, { status: 200 });
        } else {
          return Response.json({
            success: false,
            error: "Invalid credentials",
          }, { status: 401 });
        }
      } catch (parseErr) {
        console.error("Parse error:", parseErr);
        return Response.json({
          success: false,
          error: "Development mode: use admin@gmail.com / admin@123",
        }, { status: 400 });
      }
    }

    return Response.json({ error: "Authentication service unavailable", success: false }, { status: 502 });
  }
}

export async function GET(request: Request) {
  return proxyRequest(request);
}

export async function POST(request: Request) {
  return proxyRequest(request);
}
