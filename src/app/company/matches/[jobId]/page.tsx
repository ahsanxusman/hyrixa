import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { CompanyMatchesList } from "@/components/matches/company-matches-list";

export default async function CompanyMatchesPage({
  params,
}: {
  params: Promise<{ jobId: string }>;
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== "COMPANY") {
    redirect("/dashboard");
  }

  // Await params in Next.js 15+
  const { jobId } = await params;

  const job = await db.job.findUnique({
    where: { id: jobId },
    include: { companyProfile: true },
  });

  if (!job || job.companyProfile.userId !== session.user.id) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Candidate Matches</h1>
        <p className="text-muted-foreground mt-2">
          AI-powered candidate recommendations for:{" "}
          <span className="font-semibold">{job.title}</span>
        </p>
      </div>

      <CompanyMatchesList jobId={jobId} />
    </div>
  );
}
