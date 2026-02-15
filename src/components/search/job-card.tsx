"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Briefcase,
  MapPin,
  DollarSign,
  Star,
  Bookmark,
  BookmarkCheck,
  Building2,
  TrendingUp,
  ExternalLink,
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { SourceBadge } from "@/components/ui/source-badge";
import { toast } from "sonner";

interface JobCardProps {
  job: {
    id: string;
    title: string;
    jobType: string;
    experienceLevel: string;
    location: string;
    remote: boolean;
    salaryMin: number | null;
    salaryMax: number | null;
    salaryCurrency: string;
    description: string;
    skills: string[];
    postedAt: string | null;
    matchScore?: number;
    recommendationScore?: number;
    recommendationReason?: string;
    source: string;
    externalUrl?: string;
    displayCompanyName?: string;
    displayCompanyLogo?: string;
    companyProfile?: {
      companyName: string;
      companyLogo: string | null;
      companySize: string | null;
      industry: string | null;
    };
  };
  showMatchScore?: boolean;
}

export function JobCard({ job, showMatchScore = true }: JobCardProps) {
  const [isSaved, setIsSaved] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isExternal = job.source !== "INTERNAL";
  const companyName =
    job.displayCompanyName || job.companyProfile?.companyName || "Company";
  const companyLogo = job.displayCompanyLogo || job.companyProfile?.companyLogo;

  useEffect(() => {
    checkIfSaved();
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

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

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

  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return "Not disclosed";

    const currency = job.salaryCurrency || "USD";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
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

  const matchScore = job.matchScore || job.recommendationScore || 0;
  const hasScore = showMatchScore && matchScore > 0;

  return (
    <Link href={`/jobs/${job.id}`}>
      <Card
        className="hover:shadow-lg transition-all cursor-pointer"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <CardContent className="pt-6">
          <div className="space-y-4">
            {/* Header - Mobile Optimized */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="flex items-start gap-3 md:gap-4 grow">
                {/* Company Logo - Smaller on mobile */}
                {companyLogo ? (
                  <div className="h-12 w-12 md:h-16 md:w-16 rounded-lg border overflow-hidden bg-white shrink-0">
                    <Image
                      src={companyLogo}
                      alt={companyName}
                      width={64}
                      height={64}
                      className="object-contain w-full h-full"
                    />
                  </div>
                ) : (
                  <div className="h-12 w-12 md:h-16 md:w-16 rounded-lg bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
                    <Building2 className="h-6 w-6 md:h-8 md:w-8 text-white" />
                  </div>
                )}

                {/* Job Info */}
                <div className="grow min-w-0">
                  <div className="flex items-start gap-2 mb-1 flex-wrap">
                    <h3 className="text-lg md:text-xl font-semibold hover:text-primary transition-colors">
                      {job.title}
                    </h3>
                    <div className="flex gap-2 flex-wrap items-center">
                      <SourceBadge
                        source={job.source as any}
                        showIcon={true}
                        size="sm"
                      />
                      {isExternal && (
                        <Badge variant="outline" className="text-xs">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          External
                        </Badge>
                      )}
                      {hasScore && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger>
                              <Badge
                                variant="secondary"
                                className="flex items-center gap-1"
                              >
                                <TrendingUp className="h-3 w-3" />
                                {Math.round(matchScore * 100)}%
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="font-semibold">
                                {matchScore >= 0.8
                                  ? "Great"
                                  : matchScore >= 0.6
                                  ? "Good"
                                  : "Fair"}{" "}
                                Match
                              </p>
                              {job.recommendationReason && (
                                <p className="text-xs">
                                  {job.recommendationReason}
                                </p>
                              )}
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </div>

                  <p className="text-sm md:text-base text-muted-foreground mb-2 md:mb-3">
                    {companyName}
                  </p>

                  {/* Info Grid - Stack on mobile */}
                  <div className="grid grid-cols-1 md:flex md:flex-wrap gap-2 md:gap-3 text-xs md:text-sm">
                    <div className="flex items-center gap-1">
                      <Briefcase className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
                      <span>{job.jobType.replace("_", " ")}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
                      <span>
                        {job.location}
                        {job.remote && " • Remote"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-3 w-3 md:h-4 md:w-4 text-muted-foreground" />
                      <span>{formatSalary()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Save Button - Hide on mobile, show on hover on desktop */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSave}
                className={`hidden md:flex shrink-0 ${
                  isHovered ? "opacity-100" : "opacity-0"
                } transition-opacity`}
              >
                {isSaved ? (
                  <BookmarkCheck className="h-5 w-5 text-primary" />
                ) : (
                  <Bookmark className="h-5 w-5" />
                )}
              </Button>

              {/* Mobile Save Button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleSave}
                className="md:hidden absolute top-4 right-4"
              >
                {isSaved ? (
                  <BookmarkCheck className="h-5 w-5 text-primary" />
                ) : (
                  <Bookmark className="h-5 w-5" />
                )}
              </Button>
            </div>

            {/* Match Score Breakdown */}
            {hasScore && matchScore >= 0.7 && (
              <div className="bg-primary/5 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Star className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium">
                    Why this is a good match
                  </span>
                </div>
                <Progress value={matchScore * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  Based on your profile, skills, and preferences
                </p>
              </div>
            )}

            {/* External Job Warning */}
            {isExternal && (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                <p className="text-xs text-amber-800">
                  <ExternalLink className="h-3 w-3 inline mr-1" />
                  This job is posted on {job.source}. You'll be redirected to
                  apply.
                </p>
              </div>
            )}

            {/* Description Preview */}
            <p className="text-sm text-muted-foreground line-clamp-2">
              {job.description}
            </p>

            {/* Skills */}
            {job.skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {job.skills.slice(0, 5).map((skill) => (
                  <Badge key={skill} variant="outline" className="text-xs">
                    {skill}
                  </Badge>
                ))}
                {job.skills.length > 5 && (
                  <Badge variant="outline" className="text-xs">
                    +{job.skills.length - 5} more
                  </Badge>
                )}
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between pt-2 border-t">
              <p className="text-xs text-muted-foreground">
                {job.postedAt
                  ? `Posted ${format(new Date(job.postedAt), "MMM d, yyyy")}`
                  : "Recently posted"}
              </p>
              {job.companyProfile?.companySize && (
                <p className="text-xs text-muted-foreground">
                  {job.companyProfile.companySize} employees
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
