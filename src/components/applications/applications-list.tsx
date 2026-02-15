"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { FileText, Building2, MapPin, Calendar } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";

interface Application {
  id: string;
  status: string;
  matchScore: number | null;
  createdAt: string;
  job: {
    id: string;
    title: string;
    location: string;
    jobType: string;
    companyProfile: {
      companyName: string;
      companyLogo: string | null;
    };
  };
  timeline: Array<{
    status: string;
    createdAt: string;
  }>;
}

export function ApplicationsList() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      const statusParam = filter !== "all" ? `?status=${filter}` : "";
      const response = await fetch(`/api/applications${statusParam}`);
      const data = await response.json();

      if (response.ok) {
        setApplications(data.applications);
      }
    } catch (error) {
      console.error("Failed to fetch applications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: any; color: string }> = {
      PENDING: { variant: "secondary", color: "bg-gray-100 text-gray-800" },
      REVIEWING: { variant: "default", color: "bg-blue-100 text-blue-800" },
      SHORTLISTED: {
        variant: "default",
        color: "bg-purple-100 text-purple-800",
      },
      INTERVIEW_SCHEDULED: {
        variant: "default",
        color: "bg-indigo-100 text-indigo-800",
      },
      INTERVIEWED: { variant: "default", color: "bg-cyan-100 text-cyan-800" },
      OFFER_EXTENDED: {
        variant: "default",
        color: "bg-green-100 text-green-800",
      },
      ACCEPTED: { variant: "default", color: "bg-green-100 text-green-800" },
      REJECTED: { variant: "destructive", color: "bg-red-100 text-red-800" },
      WITHDRAWN: { variant: "outline", color: "bg-gray-100 text-gray-800" },
    };

    const config = variants[status] || variants.PENDING;

    return <Badge className={config.color}>{status.replace("_", " ")}</Badge>;
  };

  const statusCounts = {
    all: applications.length,
    PENDING: applications.filter((a) => a.status === "PENDING").length,
    REVIEWING: applications.filter((a) =>
      [
        "REVIEWING",
        "SHORTLISTED",
        "INTERVIEW_SCHEDULED",
        "INTERVIEWED",
      ].includes(a.status)
    ).length,
    OFFER_EXTENDED: applications.filter((a) => a.status === "OFFER_EXTENDED")
      .length,
    REJECTED: applications.filter((a) =>
      ["REJECTED", "WITHDRAWN"].includes(a.status)
    ).length,
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="all">All ({statusCounts.all})</TabsTrigger>
              <TabsTrigger value="PENDING">
                Pending ({statusCounts.PENDING})
              </TabsTrigger>
              <TabsTrigger value="REVIEWING">
                In Progress ({statusCounts.REVIEWING})
              </TabsTrigger>
              <TabsTrigger value="OFFER_EXTENDED">
                Offers ({statusCounts.OFFER_EXTENDED})
              </TabsTrigger>
              <TabsTrigger value="REJECTED">
                Closed ({statusCounts.REJECTED})
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* Applications */}
      {applications.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">
                No applications yet
              </h3>
              <p className="text-muted-foreground mb-4">
                Start applying to jobs to track them here
              </p>
              <Link href="/jobs">
                <Button>Browse Jobs</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <Link key={application.id} href={`/applications/${application.id}`}>
              <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    {/* Company Logo */}
                    {application.job.companyProfile.companyLogo ? (
                      <div className="h-16 w-16 rounded-lg border overflow-hidden bg-white shrink-0">
                        <Image
                          src={application.job.companyProfile.companyLogo}
                          alt={application.job.companyProfile.companyName}
                          width={64}
                          height={64}
                          className="object-contain w-full h-full"
                        />
                      </div>
                    ) : (
                      <div className="h-16 w-16 rounded-lg bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
                        <Building2 className="h-8 w-8 text-white" />
                      </div>
                    )}

                    {/* Application Info */}
                    <div className="grow">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-semibold">
                            {application.job.title}
                          </h3>
                          <p className="text-muted-foreground">
                            {application.job.companyProfile.companyName}
                          </p>
                        </div>
                        {getStatusBadge(application.status)}
                      </div>

                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-3">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          <span>{application.job.location}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FileText className="h-4 w-4" />
                          <span>
                            {application.job.jobType.replace("_", " ")}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>
                            Applied{" "}
                            {format(
                              new Date(application.createdAt),
                              "MMM d, yyyy"
                            )}
                          </span>
                        </div>
                      </div>

                      {application.matchScore !== null && (
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">
                            Match Score:
                          </span>
                          <Badge variant="secondary">
                            {Math.round(application.matchScore * 100)}%
                          </Badge>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
