"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { JobCard } from "./job-card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { JobComparison } from "@/components/job/job-comparison";
import { Loader2, Scale, Info } from "lucide-react";
import { FadeIn } from "../ui/fade-in";
import { JobCardSkeleton } from "../ui/job-card-skeleton";

export function JobSearchResults() {
  const searchParams = useSearchParams();
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedJobs, setSelectedJobs] = useState<Set<string>>(new Set());
  const [showComparison, setShowComparison] = useState(false);

  useEffect(() => {
    fetchJobs();
  }, [searchParams]);

  const fetchJobs = async () => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/search/jobs?${searchParams.toString()}`
      );
      const data = await response.json();

      if (response.ok) {
        setJobs(data.jobs);
      }
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleJobSelection = (jobId: string) => {
    const newSelected = new Set(selectedJobs);
    if (newSelected.has(jobId)) {
      newSelected.delete(jobId);
    } else {
      if (newSelected.size >= 4) {
        alert("You can compare up to 4 jobs at once");
        return;
      }
      newSelected.add(jobId);
    }
    setSelectedJobs(newSelected);
  };

  const handleCompare = () => {
    setShowComparison(true);
  };

  const selectedJobData = jobs.filter((job) => selectedJobs.has(job.id));

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <JobCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Comparison Bar */}
      {selectedJobs.size > 0 && (
        <Alert>
          <Scale className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>
              {selectedJobs.size} job{selectedJobs.size > 1 ? "s" : ""} selected
              for comparison
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedJobs(new Set())}
              >
                Clear
              </Button>
              <Button
                size="sm"
                onClick={handleCompare}
                disabled={selectedJobs.size < 2}
              >
                <Scale className="h-4 w-4 mr-2" />
                Compare ({selectedJobs.size})
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Enable Comparison Mode */}
      {jobs.length > 0 && selectedJobs.size === 0 && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Info className="h-4 w-4" />
          <span>Click checkboxes to compare jobs side-by-side (up to 4)</span>
        </div>
      )}

      {/* Results */}
      {jobs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No jobs found. Try adjusting your search criteria.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job, index) => (
            <FadeIn key={job.id} delay={index * 0.05}>
              <div className="flex gap-3 items-start">
                <Checkbox
                  checked={selectedJobs.has(job.id)}
                  onCheckedChange={() => toggleJobSelection(job.id)}
                  className="mt-6"
                />
                <div className="grow">
                  <JobCard job={job} showMatchScore={true} />
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      )}

      {/* Comparison Dialog */}
      <JobComparison
        jobs={selectedJobData}
        open={showComparison}
        onClose={() => setShowComparison(false)}
      />
    </div>
  );
}
