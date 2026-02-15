import { auth } from "@/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { ApplicationDetail } from "@/components/applications/application-detail";

export default async function ApplicationDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();

  if (!session?.user || session.user.role !== "CANDIDATE") {
    redirect("/dashboard");
  }

  const application = await db.application.findUnique({
    where: { id: params.id },
    include: {
      job: {
        include: {
          companyProfile: {
            select: {
              companyName: true,
              companyLogo: true,
              companySize: true,
              industry: true,
              companyDescription: true,
            },
          },
        },
      },
      cv: true,
      timeline: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!application) {
    notFound();
  }

  // Verify ownership
  const profile = await db.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (application.candidateId !== profile?.id) {
    redirect("/applications");
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <ApplicationDetail application={application} />
    </div>
  );
}
