import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Briefcase, Users, Zap, Shield, TrendingUp, Star } from "lucide-react";
import { auth } from "../auth";

export default async function HomePage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Find Your Perfect Match with{" "}
            <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-indigo-600">
              AI-Powered
            </span>{" "}
            Job Matching
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Connect candidates with opportunities and companies with talent
            using intelligent AI matching algorithms
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/signup">
              <Button size="lg" className="text-lg px-8">
                Get Started
              </Button>
            </Link>
            <Link href="/auth/signin">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">
          Why Choose AI Job Portal?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Card>
            <CardContent className="pt-6">
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                AI-Powered Matching
              </h3>
              <p className="text-gray-600">
                Advanced algorithms analyze CVs and job requirements to find the
                perfect matches
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Smart Recommendations
              </h3>
              <p className="text-gray-600">
                Get personalized job recommendations based on your skills and
                preferences
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Secure & Private</h3>
              <p className="text-gray-600">
                Your data is encrypted and protected with enterprise-grade
                security
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* For Candidates/Companies Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12">
          <Card className="border-2 border-blue-200">
            <CardContent className="pt-8">
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4">For Candidates</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <Star className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <span>Upload your CV for intelligent job matching</span>
                </li>
                <li className="flex items-start">
                  <Star className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <span>Receive personalized job recommendations</span>
                </li>
                <li className="flex items-start">
                  <Star className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <span>Get matched with companies seeking your skills</span>
                </li>
                <li className="flex items-start">
                  <Star className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                  <span>Natural language job search</span>
                </li>
              </ul>
              <Link href="/auth/signup">
                <Button className="mt-6 w-full">Find Your Dream Job</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="border-2 border-indigo-200">
            <CardContent className="pt-8">
              <div className="h-12 w-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <Briefcase className="h-6 w-6 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-bold mb-4">For Companies</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <Star className="h-5 w-5 text-indigo-600 mr-2 mt-0.5" />
                  <span>Post jobs and find top talent automatically</span>
                </li>
                <li className="flex items-start">
                  <Star className="h-5 w-5 text-indigo-600 mr-2 mt-0.5" />
                  <span>AI-ranked candidate matches with scores</span>
                </li>
                <li className="flex items-start">
                  <Star className="h-5 w-5 text-indigo-600 mr-2 mt-0.5" />
                  <span>Automated candidate screening</span>
                </li>
                <li className="flex items-start">
                  <Star className="h-5 w-5 text-indigo-600 mr-2 mt-0.5" />
                  <span>Instant notifications for perfect matches</span>
                </li>
              </ul>
              <Link href="/auth/signup">
                <Button className="mt-6 w-full" variant="secondary">
                  Hire Top Talent
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-20">
        <Card className="bg-linear-to-r from-blue-600 to-indigo-600 border-none">
          <CardContent className="py-12 text-center text-white">
            <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-xl mb-8 opacity-90">
              Join thousands of candidates and companies using AI Job Portal
            </p>
            <Link href="/auth/signup">
              <Button size="lg" variant="secondary" className="text-lg px-8">
                Create Free Account
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
