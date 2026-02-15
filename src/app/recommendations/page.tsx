import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RecommendationsForYou } from "@/components/recommendations/for-you";
import { MightLikeRecommendations } from "@/components/recommendations/might-like";

export default async function RecommendationsPage() {
  const session = await auth();

  if (!session?.user || session.user.role !== "CANDIDATE") {
    redirect("/dashboard");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Job Recommendations</h1>
        <p className="text-muted-foreground text-lg">
          Personalized job suggestions powered by AI
        </p>
      </div>

      <Tabs defaultValue="for-you" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="for-you">For You</TabsTrigger>
          <TabsTrigger value="might-like">You Might Like</TabsTrigger>
        </TabsList>

        <TabsContent value="for-you" className="mt-6">
          <RecommendationsForYou />
        </TabsContent>

        <TabsContent value="might-like" className="mt-6">
          <MightLikeRecommendations />
        </TabsContent>
      </Tabs>
    </div>
  );
}
