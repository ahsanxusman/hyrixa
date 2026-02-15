import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { JobSyncService } from "@/lib/external-jobs/sync-service";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get("limit") || "20");

    const syncService = new JobSyncService();
    const history = await syncService.getSyncHistory(limit);

    return NextResponse.json({ history });
  } catch (error: any) {
    console.error("Get sync history error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch sync history" },
      { status: 500 }
    );
  }
}
