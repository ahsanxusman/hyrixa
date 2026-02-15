"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ApplyModal } from "@/components/applications/apply-modal";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

interface ApplyButtonProps {
  jobId: string;
  jobTitle: string;
}

export function ApplyButton({ jobId, jobTitle }: ApplyButtonProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  useEffect(() => {
    checkApplicationStatus();
  }, [jobId]);

  const checkApplicationStatus = async () => {
    if (!session?.user) return;

    try {
      const response = await fetch("/api/applications");
      const data = await response.json();

      if (response.ok) {
        const applied = data.applications.some(
          (app: any) => app.job.id === jobId
        );
        setHasApplied(applied);
      }
    } catch (error) {
      console.error("Failed to check application status:", error);
    }
  };

  const handleApplyClick = () => {
    if (!session?.user) {
      router.push("/auth/signin?callbackUrl=" + window.location.pathname);
      return;
    }

    if (session.user.role !== "CANDIDATE") {
      return;
    }

    setShowApplyModal(true);
  };

  if (!session?.user || session.user.role !== "CANDIDATE") {
    return null;
  }

  if (hasApplied) {
    return (
      <Button size="lg" disabled className="bg-green-600">
        <CheckCircle2 className="h-5 w-5 mr-2" />
        Already Applied
      </Button>
    );
  }

  return (
    <>
      <Button size="lg" onClick={handleApplyClick}>
        Apply Now
      </Button>
      <ApplyModal
        jobId={jobId}
        jobTitle={jobTitle}
        open={showApplyModal}
        onOpenChange={setShowApplyModal}
      />
    </>
  );
}
