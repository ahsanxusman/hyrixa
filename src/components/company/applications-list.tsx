"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { User, Briefcase, Calendar, Star } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import { toast } from "sonner";

export function CompanyApplicationsList() {
  const [applications, setApplications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState("all");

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

  const handleStatusChange = async (
    applicationId: string,
    newStatus: string
  ) => {
    try {
      const response = await fetch(
        `/api/applications/${applicationId}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed to update status");
      }

      toast("Status updated", {
        description: "Application status has been updated successfully",
      });

      fetchApplications();
    } catch (error) {
      toast("Update failed", {
        description: "Failed to update application status",
      });
    }
  };

  const statusCounts = {
    all: applications.length,
    PENDING: applications.filter((a) => a.status === "PENDING").length,
    REVIEWING: applications.filter((a) =>
      ["REVIEWING", "SHORTLISTED"].includes(a.status)
    ).length,
    INTERVIEW_SCHEDULED: applications.filter((a) =>
      ["INTERVIEW_SCHEDULED", "INTERVIEWED"].includes(a.status)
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
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({statusCounts.all})</TabsTrigger>
              <TabsTrigger value="PENDING">
                New ({statusCounts.PENDING})
              </TabsTrigger>
              <TabsTrigger value="REVIEWING">
                Reviewing ({statusCounts.REVIEWING})
              </TabsTrigger>
              <TabsTrigger value="INTERVIEW_SCHEDULED">
                Interview ({statusCounts.INTERVIEW_SCHEDULED})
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
              <User className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
              <h3 className="text-lg font-semibold mb-2">
                No applications yet
              </h3>
              <p className="text-muted-foreground">
                Applications will appear here as candidates apply
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((application) => (
            <Card key={application.id}>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 grow">
                    {/* Avatar */}
                    <div className="h-16 w-16 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shrink-0">
                      {application.candidate.fullName
                        .split(" ")
                        .map((n: string) => n[0])
                        .join("")
                        .toUpperCase()}
                    </div>

                    {/* Candidate Info */}
                    <div className="grow">
                      <div className="flex items-center gap-2 mb-1">
                        <Link href={`/company/applications/${application.id}`}>
                          <h3 className="text-xl font-semibold hover:text-primary">
                            {application.candidate.fullName}
                          </h3>
                        </Link>
                        {application.matchScore && (
                          <Badge
                            variant="secondary"
                            className="flex items-center gap-1"
                          >
                            <Star className="h-3 w-3" />
                            {Math.round(application.matchScore * 100)}%
                          </Badge>
                        )}
                      </div>

                      {application.candidate.title && (
                        <p className="text-muted-foreground mb-2">
                          {application.candidate.title}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Briefcase className="h-4 w-4" />
                          <span>{application.job.title}</span>
                        </div>
                        {application.candidate.yearsOfExperience && (
                          <div className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            <span>
                              {application.candidate.yearsOfExperience} years
                              exp.
                            </span>
                          </div>
                        )}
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

                      {/* Skills */}
                      {application.candidate.skills.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {application.candidate.skills
                            .slice(0, 4)
                            .map((skill: any) => (
                              <Badge
                                key={skill.id}
                                variant="outline"
                                className="text-xs"
                              >
                                {skill.name}
                              </Badge>
                            ))}
                          {application.candidate.skills.length > 4 && (
                            <Badge variant="outline" className="text-xs">
                              +{application.candidate.skills.length - 4} more
                            </Badge>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Status & Actions */}
                  <div className="flex flex-col gap-3">
                    <Select
                      value={application.status}
                      onValueChange={(value) =>
                        handleStatusChange(application.id, value)
                      }
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">Pending</SelectItem>
                        <SelectItem value="REVIEWING">Reviewing</SelectItem>
                        <SelectItem value="SHORTLISTED">Shortlisted</SelectItem>
                        <SelectItem value="INTERVIEW_SCHEDULED">
                          Interview Scheduled
                        </SelectItem>
                        <SelectItem value="INTERVIEWED">Interviewed</SelectItem>
                        <SelectItem value="OFFER_EXTENDED">
                          Offer Extended
                        </SelectItem>
                        <SelectItem value="ACCEPTED">Accepted</SelectItem>
                        <SelectItem value="REJECTED">Rejected</SelectItem>
                      </SelectContent>
                    </Select>

                    <Link href={`/company/applications/${application.id}`}>
                      <Button variant="outline" className="w-full">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
