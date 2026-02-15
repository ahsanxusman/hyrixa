"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Profile } from "@prisma/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { Building2, Upload, X } from "lucide-react";
import { useDropzone } from "react-dropzone";
import Image from "next/image";
import { toast } from "sonner";

interface CompanyProfileFormProps {
  profile: Profile | null;
}

export function CompanyProfileForm({ profile }: CompanyProfileFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoPreview, setLogoPreview] = useState(profile?.companyLogo || "");

  const [formData, setFormData] = useState({
    fullName: profile?.fullName || "",
    phone: profile?.phone || "",
    companyName: profile?.companyName || "",
    companyWebsite: profile?.companyWebsite || "",
    companySize: profile?.companySize || "",
    industry: profile?.industry || "",
    companyDescription: profile?.companyDescription || "",
    foundedYear: profile?.foundedYear || new Date().getFullYear(),
    headquarters: profile?.headquarters || "",
  });

  const onDropLogo = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;

      const file = acceptedFiles[0];

      if (file.size > 5 * 1024 * 1024) {
        toast("File too large", {
          description: "Please upload an image smaller than 5MB",
        });
        return;
      }

      try {
        setIsUploadingLogo(true);

        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/company/logo/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || "Upload failed");
        }

        const result = await response.json();
        setLogoPreview(result.logoUrl);

        toast("Logo uploaded!", {
          description: "Your company logo has been uploaded successfully.",
        });

        router.refresh();
      } catch (error: any) {
        toast("Upload failed", {
          description: error.message,
        });
      } finally {
        setIsUploadingLogo(false);
      }
    },
    [router, toast]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropLogo,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 1,
    disabled: isUploadingLogo,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setIsLoading(true);

      const response = await fetch("/api/company/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update profile");
      }

      toast("Profile updated!", {
        description: "Your company profile has been successfully updated.",
      });

      router.refresh();
    } catch (error: any) {
      toast("Update failed", {
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Logo Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Company Logo</CardTitle>
          <CardDescription>Upload your company logo (max 5MB)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start gap-6">
            {logoPreview ? (
              <div className="relative">
                <div className="h-32 w-32 rounded-lg border-2 overflow-hidden bg-white">
                  <Image
                    src={logoPreview}
                    alt="Company Logo"
                    width={128}
                    height={128}
                    className="object-contain w-full h-full"
                  />
                </div>
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute -top-2 -right-2 h-8 w-8"
                  onClick={() => setLogoPreview("")}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div
                {...getRootProps()}
                className={`h-32 w-32 rounded-lg border-2 border-dashed flex items-center justify-center cursor-pointer transition-colors ${
                  isDragActive
                    ? "border-primary bg-primary/5"
                    : "border-muted-foreground/25 hover:border-primary/50"
                }`}
              >
                <input {...getInputProps()} />
                {isUploadingLogo ? (
                  <Spinner size="md" />
                ) : (
                  <div className="flex flex-col items-center gap-1">
                    <Building2 className="h-8 w-8 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground text-center">
                      Upload Logo
                    </p>
                  </div>
                )}
              </div>
            )}
            <div className="grow">
              <div {...getRootProps()} className="cursor-pointer">
                <input {...getInputProps()} />
                <Button
                  variant="outline"
                  type="button"
                  disabled={isUploadingLogo}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {logoPreview ? "Change Logo" : "Upload Logo"}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Recommended: Square image, at least 200x200px
                <br />
                Formats: JPG, PNG, WebP (Max 5MB)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Company Information */}
      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Company Information</CardTitle>
            <CardDescription>
              Tell candidates about your company
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Contact Person Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) =>
                    setFormData({ ...formData, companyName: e.target.value })
                  }
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyWebsite">Company Website</Label>
                <Input
                  id="companyWebsite"
                  type="url"
                  placeholder="https://www.example.com"
                  value={formData.companyWebsite}
                  onChange={(e) =>
                    setFormData({ ...formData, companyWebsite: e.target.value })
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry *</Label>
                <Input
                  id="industry"
                  placeholder="e.g., Technology, Healthcare, Finance"
                  value={formData.industry}
                  onChange={(e) =>
                    setFormData({ ...formData, industry: e.target.value })
                  }
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="companySize">Company Size</Label>
                <Input
                  id="companySize"
                  placeholder="e.g., 1-50, 51-200, 201-500"
                  value={formData.companySize}
                  onChange={(e) =>
                    setFormData({ ...formData, companySize: e.target.value })
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="foundedYear">Founded Year</Label>
                <Input
                  id="foundedYear"
                  type="number"
                  min="1800"
                  max={new Date().getFullYear()}
                  value={formData.foundedYear}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      foundedYear:
                        parseInt(e.target.value) || new Date().getFullYear(),
                    })
                  }
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="headquarters">Headquarters</Label>
                <Input
                  id="headquarters"
                  placeholder="e.g., San Francisco, CA"
                  value={formData.headquarters}
                  onChange={(e) =>
                    setFormData({ ...formData, headquarters: e.target.value })
                  }
                  disabled={isLoading}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="companyDescription">Company Description *</Label>
              <Textarea
                id="companyDescription"
                placeholder="Describe your company, mission, and culture..."
                rows={6}
                value={formData.companyDescription}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    companyDescription: e.target.value,
                  })
                }
                disabled={isLoading}
                required
              />
              <p className="text-xs text-muted-foreground">
                Minimum 20 characters. This will be shown to candidates viewing
                your jobs.
              </p>
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Spinner size="sm" className="mr-2" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
