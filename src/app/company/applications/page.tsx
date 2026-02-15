import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { CompanyApplicationsList } from "@/components/company/applications-list";

export default async function CompanyApplicationsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "COMPANY") {
    redirect("/dashboard");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Applications</h1>
        <p className="text-muted-foreground text-lg">
          Manage applications from candidates
        </p>
      </div>

      <CompanyApplicationsList />
    </div>
  );
}
