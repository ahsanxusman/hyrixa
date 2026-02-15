import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { SavedJobsList } from "@/components/saved-jobs/saved-jobs-list";

export default async function SavedJobsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "CANDIDATE") {
    redirect("/dashboard");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Saved Jobs</h1>
        <p className="text-muted-foreground text-lg">
          Jobs you've bookmarked for later
        </p>
      </div>

      <SavedJobsList />
    </div>
  );
}
