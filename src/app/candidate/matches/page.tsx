import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { CandidateMatchesList } from "@/components/matches/candidate-matches-list";

export default async function CandidateMatchesPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "CANDIDATE") {
    redirect("/dashboard");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Job Matches</h1>
        <p className="text-muted-foreground mt-2">
          AI-powered job recommendations based on your profile and skills
        </p>
      </div>

      <CandidateMatchesList />
    </div>
  );
}
