import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { JobForm } from "@/components/company/job-form";

export default async function EditJobPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== "COMPANY") {
    redirect("/dashboard");
  }

  const { id } = await params;

  const job = await db.job.findUnique({
    where: { id },
    include: { companyProfile: true },
  });

  if (!job || job.companyProfile.userId !== session.user.id) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Edit Job</h1>
        <p className="text-muted-foreground mt-2">
          Update your job posting details
        </p>
      </div>

      <JobForm job={job} />
    </div>
  );
}
