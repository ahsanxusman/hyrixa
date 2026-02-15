import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { JobsDataTable } from "@/components/company/jobs-data-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Link from "next/link";

export default async function CompanyJobsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "COMPANY") {
    redirect("/dashboard");
  }

  const profile = await db.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      jobs: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Jobs</h1>
          <p className="text-muted-foreground mt-2">
            Manage your job postings and view applications
          </p>
        </div>
        <Link href="/company/jobs/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Post New Job
          </Button>
        </Link>
      </div>

      <JobsDataTable jobs={profile?.jobs || []} />
    </div>
  );
}
