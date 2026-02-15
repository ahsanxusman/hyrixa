import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sources = [
      {
        id: "LINKEDIN",
        name: "LinkedIn",
        description: "Professional networking platform",
        enabled: true,
        icon: "/icons/linkedin.svg",
      },
      {
        id: "INDEED",
        name: "Indeed",
        description: "Job search engine",
        enabled: true,
        icon: "/icons/indeed.svg",
      },
      {
        id: "GLASSDOOR",
        name: "Glassdoor",
        description: "Company reviews and jobs",
        enabled: true,
        icon: "/icons/glassdoor.svg",
      },
      {
        id: "INTERNAL",
        name: "Our Platform",
        description: "Jobs posted directly on our platform",
        enabled: true,
        icon: "/icons/logo.svg",
      },
    ];

    return NextResponse.json({ sources });
  } catch (error) {
    console.error("Get sources error:", error);
    return NextResponse.json(
      { error: "Failed to fetch sources" },
      { status: 500 }
    );
  }
}
