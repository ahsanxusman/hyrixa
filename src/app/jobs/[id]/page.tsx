import { auth } from "@/auth";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { JobDetailView } from "@/components/job/job-detail-view";

export default async function JobDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();

  const job = await db.job.findUnique({
    where: { id: params.id },
    include: {
      companyProfile: {
        select: {
          userId: true,
          companyName: true,
          companyLogo: true,
          companySize: true,
          industry: true,
          companyDescription: true,
          website: true,
        },
      },
    },
  });

  if (!job) {
    notFound();
  }

  // Get match score if user is a candidate
  let matchScore = null;
  if (session?.user?.role === "CANDIDATE") {
    const profile = await db.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (profile) {
      const match = await db.match.findUnique({
        where: {
          jobId_candidateId: {
            jobId: job.id,
            candidateId: profile.id,
          },
        },
      });

      matchScore = match?.score || null;
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <JobDetailView job={job} matchScore={matchScore} />
    </div>
  );
}
