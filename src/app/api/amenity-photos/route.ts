import { NextRequest, NextResponse } from "next/server";

const API_BASE = "https://api1.digitrixmedia.com/KASHEDI/api/amenity-photos-api.php";

export async function GET(request: NextRequest) {
  try {
    const response = await fetch(API_BASE, {
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ error: "API error" }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const response = await fetch(API_BASE, {
      method: "POST",
      body: formData,
    });

    const responseText = await response.text();

    if (!response.ok) {
      console.error("PHP Error:", responseText);
      let errorMsg = "Upload failed";
      try {
        const errorData = JSON.parse(responseText);
        errorMsg = errorData.error || errorMsg;
      } catch (e) {}
      return NextResponse.json({ error: errorMsg }, { status: response.status });
    }

    try {
      const data = JSON.parse(responseText);
      return NextResponse.json(data);
    } catch (parseError) {
      console.error("Parse error:", responseText);
      return NextResponse.json({ error: "Invalid response from server" }, { status: 500 });
    }
  } catch (error) {
    console.error("POST error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const body = await request.text();

    const response = await fetch(API_BASE, {
      method: "DELETE",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body,
    });

    if (!response.ok) {
      return NextResponse.json({ error: "Delete failed" }, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
