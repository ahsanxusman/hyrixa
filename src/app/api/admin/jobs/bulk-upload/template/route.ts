import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { generateJobCSVTemplate } from "@/lib/bulk-upload";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const template = generateJobCSVTemplate();

    return new NextResponse(template, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="job-upload-template.csv"',
      },
    });
  } catch (error) {
    console.error("Generate template error:", error);
    return NextResponse.json(
      { error: "Failed to generate template" },
      { status: 500 }
    );
  }
}
