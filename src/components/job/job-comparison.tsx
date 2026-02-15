"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Briefcase,
  MapPin,
  DollarSign,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { SourceBadge } from "@/components/ui/source-badge";
import Image from "next/image";

interface Job {
  id: string;
  title: string;
  source: string;
  jobType: string;
  experienceLevel: string;
  location: string;
  remote: boolean;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  skills: string[];
  matchScore?: number;
  displayCompanyName?: string;
  displayCompanyLogo?: string;
  externalUrl?: string;
}

interface JobComparisonProps {
  jobs: Job[];
  open: boolean;
  onClose: () => void;
}

export function JobComparison({ jobs, open, onClose }: JobComparisonProps) {
  if (jobs.length === 0) return null;

  const formatSalary = (job: Job) => {
    if (!job.salaryMin && !job.salaryMax) return "Not disclosed";

    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: job.salaryCurrency || "USD",
      minimumFractionDigits: 0,
      notation: "compact",
    });

    if (job.salaryMin && job.salaryMax) {
      return `${formatter.format(job.salaryMin)} - ${formatter.format(
        job.salaryMax
      )}`;
    }
    return job.salaryMin
      ? formatter.format(job.salaryMin)
      : formatter.format(job.salaryMax!);
  };

  const getMatchIcon = (score?: number) => {
    if (!score) return <AlertCircle className="h-5 w-5 text-gray-400" />;
    if (score >= 0.8)
      return <CheckCircle2 className="h-5 w-5 text-green-600" />;
    if (score >= 0.6)
      return <CheckCircle2 className="h-5 w-5 text-yellow-600" />;
    return <XCircle className="h-5 w-5 text-red-600" />;
  };

  const ComparisonRow = ({
    label,
    icon,
    values,
  }: {
    label: string;
    icon: React.ReactNode;
    values: React.ReactNode[];
  }) => (
    <div className="grid grid-cols-[200px_1fr] gap-4 py-4">
      <div className="flex items-center gap-2 font-medium text-sm">
        {icon}
        {label}
      </div>
      <div className={`grid grid-cols-${jobs.length} gap-4`}>
        {values.map((value, idx) => (
          <div key={idx} className="text-sm">
            {value}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Compare Jobs</DialogTitle>
          <DialogDescription>
            Side-by-side comparison of {jobs.length} jobs
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Job Headers */}
          <div className="grid grid-cols-[200px_1fr] gap-4">
            <div /> {/* Empty space for labels */}
            <div className={`grid grid-cols-${jobs.length} gap-4`}>
              {jobs.map((job) => (
                <Card key={job.id}>
                  <CardContent className="pt-6 text-center">
                    {job.displayCompanyLogo && (
                      <div className="h-16 w-16 mx-auto mb-3 rounded-lg border overflow-hidden bg-white">
                        <Image
                          src={job.displayCompanyLogo}
                          alt={job.displayCompanyName || ""}
                          width={64}
                          height={64}
                          className="object-contain w-full h-full"
                        />
                      </div>
                    )}
                    <h3 className="font-semibold mb-1 line-clamp-2">
                      {job.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-2">
                      {job.displayCompanyName}
                    </p>
                    <SourceBadge source={job.source as any} size="sm" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          <Separator />

          {/* Match Score */}
          <ComparisonRow
            label="Match Score"
            icon={<TrendingUp className="h-4 w-4" />}
            values={jobs.map((job) => (
              <div className="flex items-center gap-2">
                {getMatchIcon(job.matchScore)}
                <span className="font-semibold">
                  {job.matchScore
                    ? `${Math.round(job.matchScore * 100)}%`
                    : "N/A"}
                </span>
              </div>
            ))}
          />

          <Separator />

          {/* Job Type */}
          <ComparisonRow
            label="Job Type"
            icon={<Briefcase className="h-4 w-4" />}
            values={jobs.map((job) => (
              <Badge variant="outline">{job.jobType.replace("_", " ")}</Badge>
            ))}
          />

          {/* Experience Level */}
          <ComparisonRow
            label="Experience"
            icon={<TrendingUp className="h-4 w-4" />}
            values={jobs.map((job) => (
              <Badge variant="outline">
                {job.experienceLevel.replace("_", " ")}
              </Badge>
            ))}
          />

          {/* Location */}
          <ComparisonRow
            label="Location"
            icon={<MapPin className="h-4 w-4" />}
            values={jobs.map((job) => (
              <div>
                {job.location}
                {job.remote && (
                  <Badge variant="secondary" className="ml-2">
                    Remote
                  </Badge>
                )}
              </div>
            ))}
          />

          {/* Salary */}
          <ComparisonRow
            label="Salary"
            icon={<DollarSign className="h-4 w-4" />}
            values={jobs.map((job) => (
              <div className="font-medium">{formatSalary(job)}</div>
            ))}
          />

          <Separator />

          {/* Skills */}
          <div className="grid grid-cols-[200px_1fr] gap-4 py-4">
            <div className="flex items-center gap-2 font-medium text-sm">
              Required Skills
            </div>
            <div className={`grid grid-cols-${jobs.length} gap-4`}>
              {jobs.map((job) => (
                <div key={job.id} className="flex flex-wrap gap-1">
                  {job.skills.slice(0, 8).map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {job.skills.length > 8 && (
                    <Badge variant="outline" className="text-xs">
                      +{job.skills.length - 8}
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="grid grid-cols-[200px_1fr] gap-4">
            <div />
            <div className={`grid grid-cols-${jobs.length} gap-4`}>
              {jobs.map((job) => (
                <Button
                  key={job.id}
                  onClick={() => window.open(`/jobs/${job.id}`, "_blank")}
                  variant="outline"
                  size="sm"
                >
                  View Details
                </Button>
              ))}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
