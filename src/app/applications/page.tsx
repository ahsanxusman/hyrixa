import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ApplicationsList } from "@/components/applications/applications-list";

export default async function ApplicationsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "CANDIDATE") {
    redirect("/dashboard");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">My Applications</h1>
        <p className="text-muted-foreground text-lg">
          Track the status of your job applications
        </p>
      </div>

      <ApplicationsList />
    </div>
  );
}
