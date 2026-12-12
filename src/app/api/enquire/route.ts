import { NextRequest, NextResponse } from "next/server";

export type EnquiryPayload = {
  name: string;
  phone: string;
  email: string;
  message: string;
  preferredContact?: "Phone" | "Email" | "WhatsApp";
  interest?: string;
};

// Validates the enquiry and stores it through the PHP API, where the admin
// panel's Enquiries page reads it.
export async function POST(req: NextRequest) {
  let body: Partial<EnquiryPayload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  if (!body.name || !body.phone || !body.email) {
    return NextResponse.json(
      { ok: false, error: "Name, phone and email are required" },
      { status: 422 }
    );
  }

  try {
    const response = await fetch(
      "https://api1.digitrixmedia.com/KASHEDI/api/admin-content-api.php?action=enquiry-create",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );
    const data = await response.json();
    if (!response.ok || !data.success) {
      return NextResponse.json({ ok: false, error: data.error || "Could not save your enquiry" }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Enquiry save failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not send your enquiry right now. Please try again." },
      { status: 502 }
    );
  }
}
