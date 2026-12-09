import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const amenity_id = formData.get("amenity_id") as string;

    if (!file || !amenity_id) {
      return NextResponse.json({ error: "Missing file or amenity_id" }, { status: 400 });
    }

    // Create FormData to send to PHP backend
    const phpFormData = new FormData();
    phpFormData.append("file", file);
    phpFormData.append("amenity_id", amenity_id);

    // Forward to PHP backend
    const phpResponse = await fetch("https://api1.digitrixmedia.com/KASHEDI/api/amenities-upload.php", {
      method: "POST",
      body: phpFormData,
    });

    if (!phpResponse.ok) {
      return NextResponse.json({ error: "PHP backend error" }, { status: 500 });
    }

    const result = await phpResponse.json();
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
