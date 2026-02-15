"use client";

import { Profile, Skill, Experience, Education, CV } from "@prisma/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  User,
  MapPin,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Award,
  FileText,
  Calendar,
  ExternalLink,
  Github,
  Linkedin,
  Globe,
} from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

type ProfileWithRelations = Profile & {
  skills: Skill[];
  experiences: Experience[];
  educations: Education[];
  cvs: CV[];
};

interface CandidateProfileViewProps {
  profile: ProfileWithRelations | null;
}

export function CandidateProfileView({ profile }: CandidateProfileViewProps) {
  if (!profile) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <p className="text-muted-foreground">No profile data available</p>
        </CardContent>
      </Card>
    );
  }

  const primaryCV = profile.cvs.find((cv) => cv.isPrimary) || profile.cvs[0];

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="shrink-0">
              <div className="h-24 w-24 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">
                  {profile.fullName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </span>
              </div>
            </div>

            <div className="grow">
              <h2 className="text-2xl font-bold">{profile.fullName}</h2>
              {profile.title && (
                <p className="text-lg text-muted-foreground">{profile.title}</p>
              )}

              <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
                {profile.location && (
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {profile.location}
                  </div>
                )}
                {profile.yearsOfExperience !== null && (
                  <div className="flex items-center gap-1">
                    <Briefcase className="h-4 w-4" />
                    {profile.yearsOfExperience} years experience
                  </div>
                )}
                {profile.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="h-4 w-4" />
                    {profile.phone}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {profile.linkedInUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={profile.linkedInUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Linkedin className="h-4 w-4 mr-2" />
                      LinkedIn
                    </a>
                  </Button>
                )}
                {profile.githubUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github className="h-4 w-4 mr-2" />
                      GitHub
                    </a>
                  </Button>
                )}
                {profile.portfolioUrl && (
                  <Button variant="outline" size="sm" asChild>
                    <a
                      href={profile.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Globe className="h-4 w-4 mr-2" />
                      Portfolio
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </div>

          {profile.bio && (
            <>
              <Separator className="my-6" />
              <div>
                <h3 className="font-semibold mb-2">About</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {profile.bio}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Skills Card */}
      {profile.skills.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              Skills
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Badge key={skill.id} variant="secondary" className="text-sm">
                  {skill.name}
                  {skill.level && (
                    <span className="ml-1 text-xs opacity-70">
                      ({skill.level.toLowerCase()})
                    </span>
                  )}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Experience Card */}
      {profile.experiences.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5" />
              Experience
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {profile.experiences.map((exp, index) => (
                <div key={exp.id}>
                  {index > 0 && <Separator className="mb-6" />}
                  <div>
                    <h4 className="font-semibold text-lg">{exp.title}</h4>
                    <p className="text-muted-foreground">{exp.company}</p>
                    {exp.location && (
                      <p className="text-sm text-muted-foreground">
                        {exp.location}
                      </p>
                    )}
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(exp.startDate), "MMM yyyy")} -{" "}
                      {exp.current
                        ? "Present"
                        : format(new Date(exp.endDate!), "MMM yyyy")}
                    </div>
                    {exp.description && (
                      <p className="mt-3 text-sm text-muted-foreground whitespace-pre-wrap">
                        {exp.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Education Card */}
      {profile.educations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Education
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {profile.educations.map((edu, index) => (
                <div key={edu.id}>
                  {index > 0 && <Separator className="mb-6" />}
                  <div>
                    <h4 className="font-semibold text-lg">{edu.degree}</h4>
                    <p className="text-muted-foreground">{edu.institution}</p>
                    <p className="text-sm text-muted-foreground">
                      {edu.fieldOfStudy}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {format(new Date(edu.startDate), "MMM yyyy")} -{" "}
                      {edu.current
                        ? "Present"
                        : format(new Date(edu.endDate!), "MMM yyyy")}
                    </div>
                    {edu.grade && (
                      <p className="mt-2 text-sm">
                        <span className="font-medium">Grade:</span> {edu.grade}
                      </p>
                    )}
                    {edu.description && (
                      <p className="mt-3 text-sm text-muted-foreground whitespace-pre-wrap">
                        {edu.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* CVs Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Curriculum Vitae
          </CardTitle>
          <CardDescription>Your uploaded CVs and resumes</CardDescription>
        </CardHeader>
        <CardContent>
          {profile.cvs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No CVs uploaded yet</p>
          ) : (
            <div className="space-y-3">
              {profile.cvs.map((cv) => (
                <div
                  key={cv.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded bg-blue-100 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">{cv.fileName}</p>
                      <p className="text-xs text-muted-foreground">
                        {(cv.fileSize / 1024 / 1024).toFixed(2)} MB • Uploaded{" "}
                        {format(new Date(cv.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {cv.isPrimary && <Badge variant="default">Primary</Badge>}
                    <Button variant="outline" size="sm" asChild>
                      <a
                        href={cv.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
