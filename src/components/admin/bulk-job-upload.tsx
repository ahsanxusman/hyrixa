"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Upload,
  Download,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";

export function BulkJobUpload() {
  const [selectedCompany, setSelectedCompany] = useState("");
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    if (!selectedCompany) {
      toast("Company required", {
        description: "Please select a company first",
      });
      return;
    }

    const file = acceptedFiles[0];

    try {
      setIsUploading(true);
      setUploadResult(null);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("companyProfileId", selectedCompany);

      const response = await fetch("/api/admin/jobs/bulk-upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setUploadResult(data);

      toast("Upload complete!", {
        description: `${data.created} jobs created successfully`,
      });
    } catch (error: any) {
      toast("Upload failed", {
        description: error.message,
      });
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
    },
    maxFiles: 1,
    disabled: isUploading || !selectedCompany,
  });

  const handleDownloadTemplate = async () => {
    try {
      const response = await fetch("/api/admin/jobs/bulk-upload/template");
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "job-upload-template.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast("Download failed", {
        description: "Failed to download template",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Bulk Job Upload</CardTitle>
          <CardDescription>
            Upload multiple jobs at once using a CSV file
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Instructions */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <ol className="list-decimal list-inside space-y-1 text-sm">
                <li>Download the CSV template</li>
                <li>Fill in job details (one job per row)</li>
                <li>Select the company to post jobs for</li>
                <li>Upload your completed CSV file</li>
              </ol>
            </AlertDescription>
          </Alert>

          {/* Download Template */}
          <div>
            <Button onClick={handleDownloadTemplate} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Download CSV Template
            </Button>
          </div>

          {/* Company Selection */}
          <div className="space-y-2">
            <Label>Select Company *</Label>
            <Select value={selectedCompany} onValueChange={setSelectedCompany}>
              <SelectTrigger>
                <SelectValue placeholder="Choose a company" />
              </SelectTrigger>
              <SelectContent>
                {/* This should fetch companies from API */}
                <SelectItem value="company1">Example Company 1</SelectItem>
                <SelectItem value="company2">Example Company 2</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Jobs will be posted under this company's profile
            </p>
          </div>

          {/* Upload Area */}
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-primary/50"
            } ${
              !selectedCompany || isUploading
                ? "opacity-50 cursor-not-allowed"
                : ""
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-2">
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
                  <p className="text-sm text-muted-foreground">Uploading...</p>
                </>
              ) : (
                <>
                  <Upload className="h-10 w-10 text-muted-foreground" />
                  <p className="text-sm font-medium">
                    {isDragActive
                      ? "Drop your CSV file here"
                      : "Drag & drop CSV file here, or click to browse"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    CSV format only
                  </p>
                </>
              )}
            </div>
          </div>

          {/* Upload Result */}
          {uploadResult && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="h-8 w-8 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold">
                          {uploadResult.created}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Jobs Created
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <XCircle className="h-8 w-8 text-red-600" />
                      <div>
                        <p className="text-2xl font-bold">
                          {uploadResult.invalid}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Invalid Rows
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Invalid Rows */}
              {uploadResult.invalidRows &&
                uploadResult.invalidRows.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Invalid Rows</CardTitle>
                      <CardDescription>
                        These rows could not be imported due to validation
                        errors
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Row</TableHead>
                              <TableHead>Errors</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {uploadResult.invalidRows.map(
                              (item: any, index: number) => (
                                <TableRow key={index}>
                                  <TableCell>{item.row}</TableCell>
                                  <TableCell>
                                    <div className="space-y-1">
                                      {item.errors.map(
                                        (error: string, i: number) => (
                                          <Badge
                                            key={i}
                                            variant="destructive"
                                            className="text-xs"
                                          >
                                            {error}
                                          </Badge>
                                        )
                                      )}
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>
                )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
