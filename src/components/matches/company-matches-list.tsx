"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  User,
  MapPin,
  Briefcase,
  TrendingUp,
  Star,
  RefreshCw,
  Mail,
  FileText,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";

interface Candidate {
  id: string;
  fullName: string;
  title: string | null;
  location: string | null;
  yearsOfExperience: number | null;
  bio: string | null;
  skills: Array<{ id: string; name: string; level: string | null }>;
  recentExperience: Array<{
    id: string;
    title: string;
    company: string;
    startDate: Date;
    endDate: Date | null;
    current: boolean;
  }>;
  hasCV: boolean;
  emailVerified: Date | null;
}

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
  candidate: Candidate;
}

interface CompanyMatchesListProps {
  jobId: string;
}

export function CompanyMatchesList({ jobId }: CompanyMatchesListProps) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(
    null
  );

  useEffect(() => {
    fetchMatches();
  }, [jobId]);

  const fetchMatches = async () => {
    try {
      const response = await fetch(`/api/matches/job/${jobId}`);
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

  const getScoreLabel = (score: number) => {
    if (score >= 0.9) return "Excellent Match";
    if (score >= 0.8) return "Great Match";
    if (score >= 0.7) return "Good Match";
    if (score >= 0.6) return "Fair Match";
    return "Potential Match";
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

  if (matches.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No matches found</h3>
            <p className="text-muted-foreground mb-4">
              We're still finding candidates that match your job requirements
            </p>
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Refresh Matches
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">
                  {matches.length} Candidate{matches.length !== 1 ? "s" : ""}{" "}
                  Match This Job
                </h3>
                <p className="text-sm text-muted-foreground">
                  Sorted by match score • Click to view details
                </p>
              </div>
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
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Matches */}
        {matches.map((match) => (
          <Card
            key={match.id}
            className="hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => setSelectedCandidate(match.candidate)}
          >
            <CardContent className="pt-6">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 grow">
                    {/* Avatar */}
                    <div className="h-16 w-16 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shrink-0">
                      {match.candidate.fullName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()}
                    </div>

                    {/* Candidate Info */}
                    <div className="grow">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-xl font-semibold">
                          {match.candidate.fullName}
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

                      {match.candidate.title && (
                        <p className="text-muted-foreground mb-2">
                          {match.candidate.title}
                        </p>
                      )}

                      <div className="flex flex-wrap gap-3 text-sm">
                        {match.candidate.yearsOfExperience !== null && (
                          <div className="flex items-center gap-1">
                            <Briefcase className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {match.candidate.yearsOfExperience} years exp.
                            </span>
                          </div>
                        )}
                        {match.candidate.location && (
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{match.candidate.location}</span>
                          </div>
                        )}
                        {match.candidate.hasCV && (
                          <Badge
                            variant="outline"
                            className="flex items-center gap-1"
                          >
                            <FileText className="h-3 w-3" />
                            CV Available
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Match Scores */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Skills Match
                      </span>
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
                    <Progress
                      value={match.locationMatch * 100}
                      className="h-2"
                    />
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
                      {match.explanation.matchedSkills
                        .slice(0, 6)
                        .map((skill) => (
                          <Badge key={skill} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                      {match.explanation.matchedSkills.length > 6 && (
                        <Badge variant="outline">
                          +{match.explanation.matchedSkills.length - 6} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3">
                  <Button
                    className="grow"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedCandidate(match.candidate);
                    }}
                  >
                    View Full Profile
                  </Button>
                  <Button variant="outline">
                    <Mail className="h-4 w-4 mr-2" />
                    Contact
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Candidate Detail Dialog */}
      <Dialog
        open={!!selectedCandidate}
        onOpenChange={() => setSelectedCandidate(null)}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">Candidate Profile</DialogTitle>
            <DialogDescription>
              Detailed information about this candidate
            </DialogDescription>
          </DialogHeader>

          {selectedCandidate && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="flex items-start gap-4">
                <div className="h-20 w-20 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
                  {selectedCandidate.fullName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-bold">
                    {selectedCandidate.fullName}
                  </h3>
                  {selectedCandidate.title && (
                    <p className="text-muted-foreground">
                      {selectedCandidate.title}
                    </p>
                  )}
                  <div className="flex gap-3 mt-2 text-sm">
                    {selectedCandidate.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {selectedCandidate.location}
                      </span>
                    )}
                    {selectedCandidate.yearsOfExperience !== null && (
                      <span className="flex items-center gap-1">
                        <Briefcase className="h-4 w-4" />
                        {selectedCandidate.yearsOfExperience} years
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bio */}
              {selectedCandidate.bio && (
                <div>
                  <h4 className="font-semibold mb-2">About</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {selectedCandidate.bio}
                  </p>
                </div>
              )}

              {/* Skills */}
              {selectedCandidate.skills.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-2">Skills</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.skills.map((skill) => (
                      <Badge key={skill.id} variant="secondary">
                        {skill.name}
                        {skill.level && (
                          <span className="ml-1 text-xs opacity-70">
                            ({skill.level.toLowerCase()})
                          </span>
                        )}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent Experience */}
              {selectedCandidate.recentExperience.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Recent Experience</h4>
                  <div className="space-y-3">
                    {selectedCandidate.recentExperience.map((exp) => (
                      <div
                        key={exp.id}
                        className="border-l-2 border-primary pl-4"
                      >
                        <p className="font-medium">{exp.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {exp.company}
                        </p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(exp.startDate), "MMM yyyy")} -{" "}
                          {exp.current
                            ? "Present"
                            : format(new Date(exp.endDate!), "MMM yyyy")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button className="grow">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
                {selectedCandidate.hasCV && (
                  <Button variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    View CV
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
