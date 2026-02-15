import { auth } from "@/auth";
import { ExternalJobsDashboard } from "@/components/external-jobs/external-jobs-dashboard";
import { redirect } from "next/navigation";

export default async function ExternalJobsPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <ExternalJobsDashboard />
    </div>
  );
}
