"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ApplicationTimeline } from "./application-timeline";
import {
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  FileText,
  Calendar,
  ArrowLeft,
  ExternalLink,
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";

interface ApplicationDetailProps {
  application: any;
}

export function ApplicationDetail({ application }: ApplicationDetailProps) {
  const router = useRouter();
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const handleWithdraw = async () => {
    try {
      setIsWithdrawing(true);

      const response = await fetch(
        `/api/applications/${application.id}/withdraw`,
        {
          method: "POST",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to withdraw application");
      }

      toast("Application withdrawn", {
        description: "Your application has been withdrawn successfully",
      });

      router.push("/applications");
      router.refresh();
    } catch (error) {
      toast("Failed to withdraw", {
        description: "Please try again later",
      });
    } finally {
      setIsWithdrawing(false);
      setShowWithdrawDialog(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      PENDING: "bg-gray-100 text-gray-800",
      REVIEWING: "bg-blue-100 text-blue-800",
      SHORTLISTED: "bg-purple-100 text-purple-800",
      INTERVIEW_SCHEDULED: "bg-indigo-100 text-indigo-800",
      INTERVIEWED: "bg-cyan-100 text-cyan-800",
      OFFER_EXTENDED: "bg-green-100 text-green-800",
      ACCEPTED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
      WITHDRAWN: "bg-gray-100 text-gray-800",
    };

    const color = variants[status] || variants.PENDING;

    return <Badge className={color}>{status.replace("_", " ")}</Badge>;
  };

  const formatSalary = () => {
    if (!application.job.salaryMin && !application.job.salaryMax)
      return "Not disclosed";

    const currency = application.job.salaryCurrency || "USD";
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
    });

    if (application.job.salaryMin && application.job.salaryMax) {
      return `${formatter.format(
        application.job.salaryMin
      )} - ${formatter.format(application.job.salaryMax)}`;
    } else if (application.job.salaryMin) {
      return `From ${formatter.format(application.job.salaryMin)}`;
    } else if (application.job.salaryMax) {
      return `Up to ${formatter.format(application.job.salaryMax)}`;
    }
  };

  const canWithdraw = !["ACCEPTED", "REJECTED", "WITHDRAWN"].includes(
    application.status
  );

  return (
    <>
      <div className="space-y-6">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Applications
        </Button>

        {/* Header Card */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-4 mb-6">
              {/* Company Logo */}
              {application.job.companyProfile.companyLogo ? (
                <div className="h-20 w-20 rounded-lg border overflow-hidden bg-white shrink-0">
                  <Image
                    src={application.job.companyProfile.companyLogo}
                    alt={application.job.companyProfile.companyName}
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
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h1 className="text-3xl font-bold">
                      {application.job.title}
                    </h1>
                    <p className="text-xl text-muted-foreground mt-1">
                      {application.job.companyProfile.companyName}
                    </p>
                  </div>
                  {getStatusBadge(application.status)}
                </div>

                <div className="flex flex-wrap gap-4 text-sm mt-4">
                  <div className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4 text-muted-foreground" />
                    <span>{application.job.jobType.replace("_", " ")}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span>
                      {application.job.location}
                      {application.job.remote && " • Remote"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                    <span>{formatSalary()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>
                      Applied{" "}
                      {format(new Date(application.createdAt), "MMM d, yyyy")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Match Score */}
            {application.matchScore !== null && (
              <div className="bg-blue-50 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-900">
                      Match Score
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      Based on your profile and skills
                    </p>
                  </div>
                  <div className="text-3xl font-bold text-blue-600">
                    {Math.round(application.matchScore * 100)}%
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <Link href={`/jobs/${application.job.id}`} className="grow">
                <Button variant="outline" className="w-full">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Job Posting
                </Button>
              </Link>
              {canWithdraw && (
                <Button
                  variant="destructive"
                  onClick={() => setShowWithdrawDialog(true)}
                >
                  Withdraw Application
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Application Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Timeline */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Application Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <ApplicationTimeline timeline={application.timeline} />
              </CardContent>
            </Card>

            {/* Cover Letter */}
            {application.coverLetter && (
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Cover Letter</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {application.coverLetter}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Column - Additional Info */}
          <div className="space-y-6">
            {/* CV */}
            {application.cv && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Submitted CV</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <FileText className="h-8 w-8 text-blue-600" />
                    <div className="grow min-w-0">
                      <p className="font-medium text-sm truncate">
                        {application.cv.fileName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(application.cv.fileSize / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full mt-3" asChild>
                    <a
                      href={application.cv.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View CV
                    </a>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Company Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">About Company</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {application.job.companyProfile.companySize && (
                  <div>
                    <p className="text-sm font-medium">Company Size</p>
                    <p className="text-sm text-muted-foreground">
                      {application.job.companyProfile.companySize} employees
                    </p>
                  </div>
                )}

                {application.job.companyProfile.industry && (
                  <div>
                    <p className="text-sm font-medium">Industry</p>
                    <p className="text-sm text-muted-foreground">
                      {application.job.companyProfile.industry}
                    </p>
                  </div>
                )}

                {application.job.companyProfile.companyDescription && (
                  <div>
                    <p className="text-sm font-medium">Description</p>
                    <p className="text-sm text-muted-foreground">
                      {application.job.companyProfile.companyDescription.substring(
                        0,
                        200
                      )}
                      {application.job.companyProfile.companyDescription
                        .length > 200 && "..."}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Withdraw Confirmation Dialog */}
      <AlertDialog
        open={showWithdrawDialog}
        onOpenChange={setShowWithdrawDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Withdraw Application?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to withdraw your application for{" "}
              {application.job.title}? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleWithdraw}
              disabled={isWithdrawing}
            >
              {isWithdrawing ? "Withdrawing..." : "Withdraw Application"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
