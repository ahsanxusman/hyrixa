import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { JobForm } from "@/components/company/job-form";

export default async function NewJobPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "COMPANY") {
    redirect("/dashboard");
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Post New Job</h1>
        <p className="text-muted-foreground mt-2">
          Create a new job posting to attract top talent
        </p>
      </div>

      <JobForm />
    </div>
  );
}
