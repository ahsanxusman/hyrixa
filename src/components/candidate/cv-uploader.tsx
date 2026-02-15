"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { CV } from "@prisma/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, Download, Trash2, Star } from "lucide-react";
import { format } from "date-fns";
import { useDropzone } from "react-dropzone";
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
import { toast } from "sonner";

interface CVUploaderProps {
  cvs: CV[];
}

export function CVUploader({ cvs }: CVUploaderProps) {
  const router = useRouter();
  const [isUploading, setIsUploading] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];

      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast("File too large", {
          description: "Please upload a file smaller than 5MB",
        });
        return;
      }

      try {
        setIsUploading(true);

        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/candidate/cv/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Upload failed");
        }

        toast("CV uploaded!", {
          description: "Your CV has been uploaded successfully.",
        });

        router.refresh();
      } catch (error: any) {
        toast("Upload failed", {
          description: error.message,
        });
      } finally {
        setIsUploading(false);
      }
    },
    [router, toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
    maxFiles: 1,
    disabled: isUploading,
  });

  const handleSetPrimary = async (cvId: string) => {
    try {
      const response = await fetch(`/api/candidate/cv/${cvId}/primary`, {
        method: "PATCH",
      });

      if (!response.ok) {
        throw new Error("Failed to set primary CV");
      }

      toast("Primary CV updated", {
        description: "This CV is now your primary CV.",
      });

      router.refresh();
    } catch (error: any) {
      toast("Failed to update", { description: error.message });
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      const response = await fetch(`/api/candidate/cv/${deleteId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete CV");
      }

      toast("CV deleted", {
        description: "Your CV has been deleted successfully.",
      });

      setDeleteId(null);
      router.refresh();
    } catch (error: any) {
      toast("Delete failed", {
        description: error.message,
      });
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Curriculum Vitae</CardTitle>
          <CardDescription>
            Upload your CV/Resume (PDF or Word format, max 5MB)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Upload Area */}
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-primary/50"
            } ${isUploading ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-2">
              {isUploading ? (
                <>
                  <Spinner size="lg" />
                  <p className="text-sm text-muted-foreground">Uploading...</p>
                </>
              ) : (
                <>
                  <Upload className="h-10 w-10 text-muted-foreground" />
                  <p className="text-sm font-medium">
                    {isDragActive
                      ? "Drop your CV here"
                      : "Drag & drop your CV here, or click to browse"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Supported formats: PDF, DOC, DOCX (Max 5MB)
                  </p>
                </>
              )}
            </div>
          </div>

          {/* CV List */}
          {cvs.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Uploaded CVs</h4>
              {cvs.map((cv) => (
                <div
                  key={cv.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-3 grow">
                    <div className="h-10 w-10 rounded bg-blue-100 flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="grow min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-medium truncate">{cv.fileName}</p>
                        {cv.isPrimary && (
                          <Badge variant="default" className="shrink-0">
                            <Star className="h-3 w-3 mr-1" />
                            Primary
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {(cv.fileSize / 1024 / 1024).toFixed(2)} MB • Uploaded{" "}
                        {format(new Date(cv.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!cv.isPrimary && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetPrimary(cv.id)}
                      >
                        Set Primary
                      </Button>
                    )}
                    <Button variant="outline" size="icon" asChild>
                      <a
                        href={cv.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setDeleteId(cv.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              CV.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
