"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  Calendar,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";
import { format } from "date-fns";
import Image from "next/image";
import { ApplyButton } from "./apply-button";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { trackExternalJobClick } from "@/lib/analytics-client";

interface JobDetailViewProps {
  job: any;
  matchScore: number | null;
}

export function JobDetailView({ job, matchScore }: JobDetailViewProps) {
  const [isSaved, setIsSaved] = useState(false);

  const isExternal = job.source !== "INTERNAL";
  const companyName = isExternal
    ? job.externalCompanyName
    : job.companyProfile?.companyName;
  const companyLogo = isExternal
    ? job.externalCompanyLogo
    : job.companyProfile?.companyLogo;

  useEffect(() => {
    checkIfSaved();
    trackJobView();
  }, [job.id]);

  const checkIfSaved = async () => {
    try {
      const response = await fetch("/api/saved-jobs");
      if (response.ok) {
        const data = await response.json();
        setIsSaved(data.savedJobs.some((sj: any) => sj.id === job.id));
      }
    } catch (error) {
      console.error("Failed to check saved status:", error);
    }
  };

  const trackJobView = async () => {
    try {
      await fetch(`/api/jobs/${job.id}/view`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duration: 0 }),
      });
    } catch (error) {
      console.error("Failed to track view:", error);
    }
  };

  const handleSaveToggle = async () => {
    try {
      if (isSaved) {
        const response = await fetch(`/api/jobs/${job.id}/save`, {
          method: "DELETE",
        });

        if (response.ok) {
          setIsSaved(false);
          toast("Job removed from saved");
        }
      } else {
        const response = await fetch(`/api/jobs/${job.id}/save`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({}),
        });

        if (response.ok) {
          setIsSaved(true);
          toast("Job saved!");
        }
      }
    } catch (error) {
      toast("Failed to save job");
    }
  };

  const handleExternalApply = async () => {
    if (job.externalUrl) {
      // Show loading toast
      toast("Redirecting...", {
        description: `Opening ${job.source} in a new tab`,
      });

      // Track the click
      await trackExternalJobClick(job.id, job.source, job.externalUrl);

      // Wait a moment for UX
      await new Promise((resolve) => setTimeout(resolve, 500));

      // Open in new tab
      window.open(job.externalUrl, "_blank", "noopener,noreferrer");

      // Show success
      toast("Redirected!", {
        description: "Application page opened in new tab",
      });
    }
  };

  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return "Not disclosed";

    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: job.salaryCurrency || "USD",
      minimumFractionDigits: 0,
    });

    if (job.salaryMin && job.salaryMax) {
      return `${formatter.format(job.salaryMin)} - ${formatter.format(
        job.salaryMax
      )}`;
    } else if (job.salaryMin) {
      return `From ${formatter.format(job.salaryMin)}`;
    } else if (job.salaryMax) {
      return `Up to ${formatter.format(job.salaryMax)}`;
    }
  };

  const getSourceBadge = () => {
    const sourceColors: Record<string, string> = {
      INTERNAL: "bg-gray-100 text-gray-800",
      LINKEDIN: "bg-blue-100 text-blue-800",
      INDEED: "bg-indigo-100 text-indigo-800",
      GLASSDOOR: "bg-green-100 text-green-800",
      ZIPRECRUITER: "bg-purple-100 text-purple-800",
    };

    return (
      <Badge
        className={sourceColors[job.source] || "bg-gray-100 text-gray-800"}
      >
        {job.source === "INTERNAL" ? "Platform" : job.source}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-start gap-4 mb-6">
            {/* Company Logo */}
            {companyLogo ? (
              <div className="h-20 w-20 rounded-lg border overflow-hidden bg-white shrink-0">
                <Image
                  src={companyLogo}
                  alt={companyName}
                  width={80}
                  height={80}
                  className="object-contain w-full h-full"
                />
              </div>
            ) : (
              <div className="h-20 w-20 rounded-lg bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
                <Building2 className="h-10 w-10 text-white" />
              </div>
            )}

            {/* Job Info */}
            <div className="grow">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h1 className="text-3xl font-bold">{job.title}</h1>
                    {getSourceBadge()}
                  </div>
                  <p className="text-xl text-muted-foreground">{companyName}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-sm mt-4">
                <div className="flex items-center gap-1">
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                  <span>{job.jobType.replace("_", " ")}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>
                    {job.location}
                    {job.remote && " • Remote"}
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span>{formatSalary()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Posted{" "}
                    {job.postedAt
                      ? format(new Date(job.postedAt), "MMM d, yyyy")
                      : "Recently"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Match Score */}
          {matchScore && matchScore > 0.6 && (
            <div className="bg-blue-50 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-900">
                    {matchScore >= 0.8
                      ? "Excellent"
                      : matchScore >= 0.7
                      ? "Great"
                      : "Good"}{" "}
                    Match for You
                  </p>
                  <p className="text-xs text-blue-700 mt-1">
                    Based on your profile, skills, and experience
                  </p>
                </div>
                <div className="text-3xl font-bold text-blue-600">
                  {Math.round(matchScore * 100)}%
                </div>
              </div>
            </div>
          )}

          {/* External Job Alert */}
          {isExternal && (
            <Alert className="mb-6">
              <ExternalLink className="h-4 w-4" />
              <AlertDescription>
                This job is posted on <strong>{job.source}</strong>. You'll be
                redirected to their website to complete your application.
              </AlertDescription>
            </Alert>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {isExternal ? (
              <Button size="lg" onClick={handleExternalApply} className="grow">
                <ExternalLink className="h-5 w-5 mr-2" />
                Apply on {job.source}
              </Button>
            ) : (
              <div className="grow">
                <ApplyButton jobId={job.id} jobTitle={job.title} />
              </div>
            )}

            <Button variant="outline" size="lg" onClick={handleSaveToggle}>
              {isSaved ? (
                <>
                  <BookmarkCheck className="h-5 w-5 mr-2" />
                  Saved
                </>
              ) : (
                <>
                  <Bookmark className="h-5 w-5 mr-2" />
                  Save Job
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Rest of the job details (description, requirements, etc.) */}
      {/* ... existing job detail content ... */}
    </div>
  );
}
