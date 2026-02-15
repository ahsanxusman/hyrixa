"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

interface ApplyModalProps {
  jobId: string;
  jobTitle: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ApplyModal({
  jobId,
  jobTitle,
  open,
  onOpenChange,
}: ApplyModalProps) {
  const router = useRouter();
  const [cvs, setCvs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    cvId: "",
    coverLetter: "",
  });

  useEffect(() => {
    if (open) {
      fetchCVs();
    }
  }, [open]);

  const fetchCVs = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/candidate/profile");
      const data = await response.json();

      if (response.ok && data.cvs) {
        setCvs(data.cvs);
        // Auto-select primary CV
        const primaryCV = data.cvs.find((cv: any) => cv.isPrimary);
        if (primaryCV) {
          setFormData((prev) => ({ ...prev, cvId: primaryCV.id }));
        }
      }
    } catch (error) {
      console.error("Failed to fetch CVs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.cvId) {
      toast("CV required", {
        description: "Please select a CV to submit with your application",
      });
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          cvId: formData.cvId,
          coverLetter: formData.coverLetter,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit application");
      }

      toast("Application submitted!", {
        description: "Your application has been sent successfully",
      });

      onOpenChange(false);
      router.push(`/applications/${data.id}`);
      router.refresh();
    } catch (error: any) {
      toast("Application failed", {
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Apply to {jobTitle}</DialogTitle>
          <DialogDescription>
            Submit your application by selecting a CV and optionally adding a
            cover letter
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* CV Selection */}
          <div className="space-y-2">
            <Label htmlFor="cv">Select CV *</Label>
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Spinner size="md" />
              </div>
            ) : cvs.length === 0 ? (
              <div className="text-sm text-muted-foreground p-4 border rounded-lg">
                No CVs uploaded. Please upload a CV first in your profile.
              </div>
            ) : (
              <Select
                value={formData.cvId}
                onValueChange={(value) =>
                  setFormData({ ...formData, cvId: value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a CV" />
                </SelectTrigger>
                <SelectContent>
                  {cvs.map((cv) => (
                    <SelectItem key={cv.id} value={cv.id}>
                      {cv.fileName} {cv.isPrimary && "(Primary)"}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          {/* Cover Letter */}
          <div className="space-y-2">
            <Label htmlFor="coverLetter">Cover Letter (Optional)</Label>
            <Textarea
              id="coverLetter"
              rows={8}
              placeholder="Write a brief cover letter explaining why you're a great fit for this role..."
              value={formData.coverLetter}
              onChange={(e) =>
                setFormData({ ...formData, coverLetter: e.target.value })
              }
            />
            <p className="text-xs text-muted-foreground">
              A well-written cover letter can increase your chances of getting
              noticed
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !formData.cvId}>
              {isSubmitting ? (
                <>
                  <Spinner size="sm" className="mr-2" />
                  Submitting...
                </>
              ) : (
                "Submit Application"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
