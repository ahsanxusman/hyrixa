import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { CandidateProfileView } from "@/components/candidate/profile-view";
import { CandidateProfileForm } from "@/components/candidate/profile-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function CandidateProfilePage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "CANDIDATE") {
    redirect("/dashboard");
  }

  const profile = await db.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      skills: true,
      experiences: {
        orderBy: { startDate: "desc" },
      },
      educations: {
        orderBy: { startDate: "desc" },
      },
      cvs: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-muted-foreground mt-2">
          Manage your professional profile and documents
        </p>
      </div>

      <Tabs defaultValue="view" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="view">View Profile</TabsTrigger>
          <TabsTrigger value="edit">Edit Profile</TabsTrigger>
        </TabsList>
        <TabsContent value="view" className="mt-6">
          <CandidateProfileView profile={profile} />
        </TabsContent>
        <TabsContent value="edit" className="mt-6">
          <CandidateProfileForm profile={profile} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
