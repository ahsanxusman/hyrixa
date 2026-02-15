"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SourceBadge } from "@/components/ui/source-badge";
import { JobCard } from "@/components/search/job-card";
import {
  TrendingUp,
  Globe,
  ExternalLink,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export function ExternalJobsDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [topJobs, setTopJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [statsRes, jobsRes] = await Promise.all([
        fetch("/api/external/stats"),
        fetch("/api/search/jobs?source=EXTERNAL&limit=10"),
      ]);

      const statsData = await statsRes.json();
      const jobsData = await jobsRes.json();

      setStats(statsData);
      setTopJobs(jobsData.jobs);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">External Job Sources</h1>
        <p className="text-muted-foreground text-lg">
          Discover opportunities from LinkedIn, Indeed, and other top job boards
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Globe className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">
                  {stats?.totalExternal || 0}
                </p>
                <p className="text-sm text-muted-foreground">External Jobs</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.todayAdded || 0}</p>
                <p className="text-sm text-muted-foreground">Added Today</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <ExternalLink className="h-8 w-8 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{stats?.sources || 0}</p>
                <p className="text-sm text-muted-foreground">Active Sources</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <RefreshCw className="h-8 w-8 text-amber-600" />
              <div>
                <p className="text-sm font-medium">Last Sync</p>
                <p className="text-xs text-muted-foreground">
                  {stats?.lastSync || "Never"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Source Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="all">All Sources</TabsTrigger>
          <TabsTrigger value="LINKEDIN">
            <SourceBadge source="LINKEDIN" showIcon={true} size="sm" />
          </TabsTrigger>
          <TabsTrigger value="INDEED">
            <SourceBadge source="INDEED" showIcon={true} size="sm" />
          </TabsTrigger>
          <TabsTrigger value="GLASSDOOR">
            <SourceBadge source="GLASSDOOR" showIcon={true} size="sm" />
          </TabsTrigger>
          <TabsTrigger value="ZIPRECRUITER">
            <SourceBadge source="ZIPRECRUITER" showIcon={true} size="sm" />
          </TabsTrigger>
          <TabsTrigger value="OTHER">Other</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6 space-y-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Recent External Jobs</h2>
            <Button asChild>
              <Link href="/search?source=EXTERNAL">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>

          <div className="space-y-4">
            {topJobs.map((job) => (
              <JobCard key={job.id} job={job} showMatchScore={true} />
            ))}
          </div>
        </TabsContent>

        {/* Other tab contents would filter by source */}
        {["LINKEDIN", "INDEED", "GLASSDOOR", "ZIPRECRUITER", "OTHER"].map(
          (source) => (
            <TabsContent key={source} value={source} className="mt-6">
              <SourceJobsList source={source} />
            </TabsContent>
          )
        )}
      </Tabs>

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle>How External Jobs Work</CardTitle>
          <CardDescription>
            We automatically import jobs from leading platforms
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mb-3">
                <span className="text-2xl">1️⃣</span>
              </div>
              <h3 className="font-semibold mb-2">Automated Import</h3>
              <p className="text-sm text-muted-foreground">
                We sync jobs from LinkedIn, Indeed, and other platforms every 6
                hours
              </p>
            </div>

            <div>
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-3">
                <span className="text-2xl">2️⃣</span>
              </div>
              <h3 className="font-semibold mb-2">AI Matching</h3>
              <p className="text-sm text-muted-foreground">
                Our AI calculates match scores for every job based on your
                profile
              </p>
            </div>

            <div>
              <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center mb-3">
                <span className="text-2xl">3️⃣</span>
              </div>
              <h3 className="font-semibold mb-2">Direct Application</h3>
              <p className="text-sm text-muted-foreground">
                Click to apply and we'll redirect you to the original posting
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SourceJobsList({ source }: { source: string }) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, [source]);

  const fetchJobs = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/search/jobs?source=${source}&limit=10`
      );
      const data = await response.json();
      setJobs(data.jobs);
    } catch (error) {
      console.error("Failed to fetch jobs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">
          Jobs from <SourceBadge source={source as any} />
        </h2>
        <Button asChild>
          <Link href={`/search?source=${source}`}>
            View All
            <ArrowRight className="h-4 w-4 ml-2" />
          </Link>
        </Button>
      </div>

      {jobs.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              No jobs available from this source yet
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} showMatchScore={true} />
          ))}
        </div>
      )}
    </div>
  );
}
