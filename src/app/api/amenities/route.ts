export async function GET(request: Request) {
  try {
    const response = await fetch(
      "https://api1.digitrixmedia.com/KASHEDI/api/amenities.php?t=" + Date.now(),
      {
        cache: 'no-store',
        headers: {
          'Accept': 'application/json'
        }
      }
    );

    if (!response.ok) {
      return Response.json({ error: `API error: ${response.status}` }, { status: response.status });
    }

    const data = await response.json();
    return Response.json(data);
  } catch (error) {
    console.error("Amenities API error:", error);
    return Response.json(
      { error: "Failed to fetch amenities" },
      { status: 500 }
    );
  }
}
