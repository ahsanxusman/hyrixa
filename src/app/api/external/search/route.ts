import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { ExternalJobService } from "@/lib/external-jobs";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("query");

    if (!query) {
      return NextResponse.json(
        { error: "Query parameter is required" },
        { status: 400 }
      );
    }

    const externalJobService = new ExternalJobService();

    const results = await externalJobService.searchJobs({
      query,
      location: searchParams.get("location") || undefined,
      remote: searchParams.get("remote") === "true",
      jobType: searchParams.get("jobType") || undefined,
      experienceLevel: searchParams.get("experienceLevel") || undefined,
      datePosted: (searchParams.get("datePosted") as any) || undefined,
      page: searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1,
    });

    return NextResponse.json({
      jobs: results,
      count: results.length,
    });
  } catch (error: any) {
    console.error("External search error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to search external jobs" },
      { status: 500 }
    );
  }
}
