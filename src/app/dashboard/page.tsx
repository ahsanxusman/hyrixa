import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  AlertCircle,
  Briefcase,
  Users,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function DashboardPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth/signin");
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true },
  });

  if (!user) {
    redirect("/auth/signin");
  }

  const matchCount =
    session.user.role === "CANDIDATE"
      ? await db.match.count({
          where: {
            candidate: {
              userId: session.user.id,
            },
            viewedByCandidate: false,
          },
        })
      : await db.match.count({
          where: {
            job: {
              companyProfile: {
                userId: session.user.id,
              },
            },
            viewedByCompany: false,
          },
        });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Welcome back, {user.profile?.fullName || "User"}!
        </h1>
        <p className="text-muted-foreground mt-2">
          {session.user.role === "CANDIDATE"
            ? "Find your dream job with AI-powered matching"
            : "Discover top talent with intelligent candidate matching"}
        </p>
      </div>

      {!session.user.emailVerified && (
        <Alert className="mb-6 border-amber-500 bg-amber-50">
          <AlertCircle className="h-4 w-4 text-amber-600" />
          <AlertDescription className="text-amber-800">
            Please verify your email address to access all features.{" "}
            <Link href="/auth/verify-email" className="font-medium underline">
              Resend verification email
            </Link>
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Account Status
            </CardTitle>
            {session.user.emailVerified ? (
              <CheckCircle2 className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-amber-600" />
            )}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {session.user.emailVerified ? (
                <Badge
                  variant="outline"
                  className="text-green-600 border-green-600"
                >
                  Verified
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="text-amber-600 border-amber-600"
                >
                  Pending
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Email verification status
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Role</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">
              {session.user.role.toLowerCase()}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Your account type
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Profile</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {user.profile ? (
                <Badge
                  variant="outline"
                  className="text-blue-600 border-blue-600"
                >
                  Complete
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="text-gray-600 border-gray-600"
                >
                  Incomplete
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Profile completion status
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Matches</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{matchCount}</div>
            <p className="text-xs text-muted-foreground mt-2">
              {session.user.role === "CANDIDATE"
                ? "New job recommendations"
                : "New candidate matches"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Get started with your account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {!session.user.emailVerified && (
              <Link href="/auth/verify-email">
                <Button variant="outline" className="w-full justify-start">
                  <AlertCircle className="mr-2 h-4 w-4" />
                  Verify Email Address
                </Button>
              </Link>
            )}
            <Link href="/profile">
              <Button variant="outline" className="w-full justify-start">
                <Users className="mr-2 h-4 w-4" />
                Complete Your Profile
              </Button>
            </Link>
            {session.user.role === "CANDIDATE" && (
              <Link href="/jobs">
                <Button variant="outline" className="w-full justify-start">
                  <Briefcase className="mr-2 h-4 w-4" />
                  Browse Jobs
                </Button>
              </Link>
            )}
            {session.user.role === "COMPANY" && (
              <Link href="/jobs/post">
                <Button variant="outline" className="w-full justify-start">
                  <Briefcase className="mr-2 h-4 w-4" />
                  Post a Job
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
            <CardDescription>
              Tips to make the most of AI Job Portal
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2 text-sm">
              {session.user.role === "CANDIDATE" ? (
                <>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>Upload your CV for AI-powered job matching</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>Add your skills and experience to your profile</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>Use natural language to search for jobs</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>Get personalized job recommendations</span>
                  </li>
                </>
              ) : (
                <>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>Complete your company profile</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>Post detailed job descriptions</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>Get AI-matched candidates automatically</span>
                  </li>
                  <li className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>Review candidate match scores</span>
                  </li>
                </>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
