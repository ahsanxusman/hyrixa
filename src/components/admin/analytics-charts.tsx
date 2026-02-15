"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { format } from "date-fns";
import { TrendingUp, Briefcase } from "lucide-react";
import Image from "next/image";

interface AnalyticsChartsProps {
  recentStats: any[];
  topJobs: any[];
}

export function AnalyticsCharts({
  recentStats,
  topJobs,
}: AnalyticsChartsProps) {
  // Prepare data for charts
  const chartData = recentStats.map((stat) => ({
    date: format(new Date(stat.date), "MMM dd"),
    users: stat.activeUsers,
    applications: stat.newApplications,
    jobs: stat.newJobs,
    searches: stat.totalSearches,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* User Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            User Activity
          </CardTitle>
          <CardDescription>Daily active users and applications</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="users"
                stroke="#8884d8"
                name="Active Users"
                strokeWidth={2}
              />
              <Line
                type="monotone"
                dataKey="applications"
                stroke="#82ca9d"
                name="Applications"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Job Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Job Activity</CardTitle>
          <CardDescription>New jobs posted and searches</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="jobs" fill="#8884d8" name="New Jobs" />
              <Bar dataKey="searches" fill="#82ca9d" name="Searches" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Top Viewed Jobs */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Top Viewed Jobs
          </CardTitle>
          <CardDescription>Most popular job postings</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topJobs.slice(0, 5).map((item, index) => (
              <div
                key={item.job.id}
                className="flex items-center gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
              >
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary font-bold">
                  {index + 1}
                </div>

                {item.job.companyProfile.companyLogo ? (
                  <div className="h-12 w-12 rounded border overflow-hidden bg-white shrink-0">
                    <Image
                      src={item.job.companyProfile.companyLogo}
                      alt={item.job.companyProfile.companyName}
                      width={48}
                      height={48}
                      className="object-contain w-full h-full"
                    />
                  </div>
                ) : (
                  <div className="h-12 w-12 rounded bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
                    <Briefcase className="h-6 w-6 text-white" />
                  </div>
                )}

                <div className="grow">
                  <h4 className="font-semibold">{item.job.title}</h4>
                  <p className="text-sm text-muted-foreground">
                    {item.job.companyProfile.companyName}
                  </p>
                </div>

                <div className="text-right">
                  <Badge variant="secondary">{item.views} views</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
