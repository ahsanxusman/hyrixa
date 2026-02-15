import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { trackEvent } from "@/lib/analytics";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const body = await request.json();

    const { event, properties, page, referrer } = body;

    if (!event) {
      return NextResponse.json(
        { error: "Event name is required" },
        { status: 400 }
      );
    }

    // Get IP and user agent
    const ipAddress =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = request.headers.get("user-agent") || undefined;

    await trackEvent({
      userId: session?.user?.id,
      event,
      properties,
      page,
      referrer,
      userAgent,
      ipAddress,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Track event error:", error);
    return NextResponse.json(
      { error: "Failed to track event" },
      { status: 500 }
    );
  }
}
