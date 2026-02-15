"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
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
  TrendingUp,
  Star,
  RefreshCw,
  Building2,
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";

interface Match {
  id: string;
  score: number;
  skillMatch: number;
  experienceMatch: number;
  locationMatch: number;
  explanation: {
    matchedSkills: string[];
    missingSkills: string[];
    experienceLevel: string;
    locationCompatibility: string;
    highlights: string[];
  };
  createdAt: string;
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
    company: {
      companyName: string;
      companyLogo: string | null;
      companySize: string | null;
      industry: string | null;
    };
  };
}

export function CandidateMatchesList() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const response = await fetch("/api/matches/candidate");
      const data = await response.json();

      if (response.ok) {
        setMatches(data.matches);
      }
    } catch (error) {
      console.error("Failed to fetch matches:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchMatches();
    setIsRefreshing(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return "text-green-600";
    if (score >= 0.6) return "text-blue-600";
    return "text-amber-600";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 0.9) return "Excellent Match";
    if (score >= 0.8) return "Great Match";
    if (score >= 0.7) return "Good Match";
    if (score >= 0.6) return "Fair Match";
    return "Potential Match";
  };

  const formatSalary = (job: Match["job"]) => {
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

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-24 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No matches yet</h3>
            <p className="text-muted-foreground mb-4">
              Complete your profile and upload your CV to get AI-powered job
              recommendations
            </p>
            <div className="flex gap-3 justify-center">
              <Link href="/candidate/profile">
                <Button>Complete Profile</Button>
              </Link>
              <Button
                variant="outline"
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                <RefreshCw
                  className={`h-4 w-4 mr-2 ${
                    isRefreshing ? "animate-spin" : ""
                  }`}
                />
                Refresh Matches
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">
                {matches.length} Job{matches.length !== 1 ? "s" : ""} Match Your
                Profile
              </h3>
              <p className="text-sm text-muted-foreground">
                Sorted by match score • Updated regularly
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Matches */}
      {matches.map((match) => (
        <Card key={match.id} className="hover:shadow-lg transition-shadow">
          <CardContent className="pt-6">
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 grow">
                  {/* Company Logo */}
                  {match.job.company.companyLogo ? (
                    <div className="h-16 w-16 rounded-lg border overflow-hidden bg-white shrink-0">
                      <Image
                        src={match.job.company.companyLogo}
                        alt={match.job.company.companyName}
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

                  {/* Job Info */}
                  <div className="grow min-w-0">
                    <div className="flex items-start gap-2 mb-1">
                      <h3 className="text-xl font-semibold">
                        {match.job.title}
                      </h3>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Badge
                              variant="secondary"
                              className="flex items-center gap-1"
                            >
                              <Star className="h-3 w-3" />
                              {Math.round(match.score * 100)}%
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="font-semibold">
                              {getScoreLabel(match.score)}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>

                    <p className="text-muted-foreground mb-3">
                      {match.job.company.companyName}
                    </p>

                    <div className="flex flex-wrap gap-3 text-sm">
                      <div className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4 text-muted-foreground" />
                        <span>{match.job.jobType.replace("_", " ")}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {match.job.location}
                          {match.job.remote && " (Remote)"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <span>{formatSalary(match.job)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Match Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Skills Match</span>
                    <span className="font-medium">
                      {Math.round(match.skillMatch * 100)}%
                    </span>
                  </div>
                  <Progress value={match.skillMatch * 100} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Experience Match
                    </span>
                    <span className="font-medium">
                      {Math.round(match.experienceMatch * 100)}%
                    </span>
                  </div>
                  <Progress
                    value={match.experienceMatch * 100}
                    className="h-2"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Location Match
                    </span>
                    <span className="font-medium">
                      {Math.round(match.locationMatch * 100)}%
                    </span>
                  </div>
                  <Progress value={match.locationMatch * 100} className="h-2" />
                </div>
              </div>

              {/* Highlights */}
              {match.explanation.highlights.length > 0 && (
                <Alert>
                  <TrendingUp className="h-4 w-4" />
                  <AlertDescription>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {match.explanation.highlights.map((highlight, idx) => (
                        <li key={idx}>{highlight}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}

              {/* Matched Skills */}
              {match.explanation.matchedSkills.length > 0 && (
                <div>
                  <p className="text-sm font-medium mb-2">Matched Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {match.explanation.matchedSkills.map((skill) => (
                      <Badge key={skill} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Link href={`/jobs/${match.job.id}`} className="grow">
                  <Button className="w-full">View Job Details</Button>
                </Link>
                <Button variant="outline">Apply Now</Button>
                <Button variant="outline" size="icon">
                  <Star className="h-4 w-4" />
                </Button>
              </div>

              {/* Posted Date */}
              {match.job.postedAt && (
                <p className="text-xs text-muted-foreground">
                  Posted {format(new Date(match.job.postedAt), "MMM d, yyyy")}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
