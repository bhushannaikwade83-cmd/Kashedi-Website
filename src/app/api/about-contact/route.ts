export const dynamic = "force-dynamic";

// Proxy to About & Contact PHP API during development
async function proxyRequest(request: Request) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const method = request.method;

  try {
    const url = `https://api1.digitrixmedia.com/KASHEDI/api/about-contact-api.php?action=${action}`;

    const fetchOptions: RequestInit = {
      method,
      headers: request.headers,
    };

    if (method !== "GET" && method !== "HEAD") {
      fetchOptions.body = await request.text();
    }

    const response = await fetch(url, fetchOptions);

    if (!response.ok) {
      throw new Error(`API returned status ${response.status}`);
    }

    const text = await response.text();

    if (!text) {
      throw new Error("Empty response from API");
    }

    const data = JSON.parse(text);
    return Response.json(data, { status: 200 });
  } catch (error) {
    console.error("API Error:", error);

    // Return fallback data for development
    if (action === "about-list") {
      return Response.json({
        success: true,
        data: {
          heading: "About 3S Landkraft LLP",
          intro: "Company story, philosophy and leadership details will be published here as they are confirmed by the project team.",
          blocks: [
            { block_id: "dev-approach", kicker: "Philosophy", title: "Development approach", text: "To be supplied by 3S Landkraft LLP: the company's approach to development, quality and its commitment to the Kashedi site." },
            { block_id: "kashedi-vision", kicker: "Vision", title: "Why Kashedi", text: "To be supplied by 3S Landkraft LLP: the vision for the site and what it means for the surrounding landscape and community." },
          ],
          people: [],
        },
      });
    }

    if (action === "contact-list") {
      return Response.json({
        success: true,
        data: {
          heading: "Enquire",
          intro: "Share a few details and the 3S Landkraft LLP team will follow up.",
          phone: "",
          whatsapp: "",
          email: "",
          address: "",
          map_link: "",
          hours: "",
        },
      });
    }

    return Response.json({ error: "Failed to fetch data", success: false }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return proxyRequest(request);
}

export async function POST(request: Request) {
  return proxyRequest(request);
}
