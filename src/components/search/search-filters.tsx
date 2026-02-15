"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import { useState } from "react";

interface FilterProps {
  filters: {
    jobType: string[];
    experienceLevel: string[];
    location: string;
    remote: boolean;
    salaryMin: string;
    salaryMax: string;
    skills: string[];
    companySize: string;
    industry: string;
    source: string; // NEW
  };
  onChange: (filters: any) => void;
  onApply: () => void;
  onClose: () => void;
}

const JOB_SOURCES = [
  { value: "", label: "All Sources" },
  { value: "INTERNAL", label: "Our Platform" },
  { value: "LINKEDIN", label: "LinkedIn" },
  { value: "INDEED", label: "Indeed" },
  { value: "GLASSDOOR", label: "Glassdoor" },
  { value: "EXTERNAL", label: "All External" },
];

const JOB_TYPES = [
  { value: "FULL_TIME", label: "Full Time" },
  { value: "PART_TIME", label: "Part Time" },
  { value: "CONTRACT", label: "Contract" },
  { value: "INTERNSHIP", label: "Internship" },
  { value: "FREELANCE", label: "Freelance" },
];

const EXPERIENCE_LEVELS = [
  { value: "ENTRY_LEVEL", label: "Entry Level" },
  { value: "MID_LEVEL", label: "Mid Level" },
  { value: "SENIOR_LEVEL", label: "Senior Level" },
  { value: "LEAD", label: "Lead" },
  { value: "EXECUTIVE", label: "Executive" },
];

const COMPANY_SIZES = [
  "1-10",
  "11-50",
  "51-200",
  "201-500",
  "501-1000",
  "1000+",
];

export function SearchFilters({
  filters,
  onChange,
  onApply,
  onClose,
}: FilterProps) {
  const [skillInput, setSkillInput] = useState("");

  const handleJobTypeToggle = (value: string) => {
    const newJobTypes = filters.jobType.includes(value)
      ? filters.jobType.filter((t) => t !== value)
      : [...filters.jobType, value];
    onChange({ ...filters, jobType: newJobTypes });
  };

  const handleExperienceLevelToggle = (value: string) => {
    const newLevels = filters.experienceLevel.includes(value)
      ? filters.experienceLevel.filter((l) => l !== value)
      : [...filters.experienceLevel, value];
    onChange({ ...filters, experienceLevel: newLevels });
  };

  const handleAddSkill = () => {
    if (!skillInput.trim() || filters.skills.includes(skillInput.trim()))
      return;
    onChange({ ...filters, skills: [...filters.skills, skillInput.trim()] });
    setSkillInput("");
  };

  const handleRemoveSkill = (skill: string) => {
    onChange({ ...filters, skills: filters.skills.filter((s) => s !== skill) });
  };

  const [salaryRange, setSalaryRange] = useState([
    parseInt(filters.salaryMin) || 0,
    parseInt(filters.salaryMax) || 200000,
  ]);

  const handleSalaryChange = (values: number[]) => {
    setSalaryRange(values);
    onChange({
      ...filters,
      salaryMin: values[0].toString(),
      salaryMax: values[1].toString(),
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Advanced Filters</CardTitle>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Source */}
          <div className="space-y-3 md:col-span-2">
            <Label htmlFor="source" className="text-base font-semibold">
              Job Source
            </Label>
            <Select
              value={filters.source}
              onValueChange={(value) => onChange({ ...filters, source: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="All sources" />
              </SelectTrigger>
              <SelectContent>
                {JOB_SOURCES.map((source) => (
                  <SelectItem key={source.value} value={source.value}>
                    {source.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Filter jobs by where they're posted
            </p>
          </div>

          {/* Job Type */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Job Type</Label>
            <div className="space-y-2">
              {JOB_TYPES.map((type) => (
                <div key={type.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`job-type-${type.value}`}
                    checked={filters.jobType.includes(type.value)}
                    onCheckedChange={() => handleJobTypeToggle(type.value)}
                  />
                  <label
                    htmlFor={`job-type-${type.value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {type.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Experience Level */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Experience Level</Label>
            <div className="space-y-2">
              {EXPERIENCE_LEVELS.map((level) => (
                <div key={level.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={`exp-level-${level.value}`}
                    checked={filters.experienceLevel.includes(level.value)}
                    onCheckedChange={() =>
                      handleExperienceLevelToggle(level.value)
                    }
                  />
                  <label
                    htmlFor={`exp-level-${level.value}`}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                  >
                    {level.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Location */}
          <div className="space-y-3">
            <Label htmlFor="location" className="text-base font-semibold">
              Location
            </Label>
            <Input
              id="location"
              placeholder="e.g., San Francisco, CA"
              value={filters.location}
              onChange={(e) =>
                onChange({ ...filters, location: e.target.value })
              }
            />
            <div className="flex items-center space-x-2 mt-2">
              <Checkbox
                id="remote"
                checked={filters.remote}
                onCheckedChange={(checked) =>
                  onChange({ ...filters, remote: checked as boolean })
                }
              />
              <label
                htmlFor="remote"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Remote only
              </label>
            </div>
          </div>

          {/* Company Size */}
          <div className="space-y-3">
            <Label htmlFor="companySize" className="text-base font-semibold">
              Company Size
            </Label>
            <Select
              value={filters.companySize || "any"}
              onValueChange={(value) =>
                onChange({
                  ...filters,
                  companySize: value === "any" ? "" : value,
                })
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Any size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any size</SelectItem>
                {COMPANY_SIZES.map((size) => (
                  <SelectItem key={size} value={size}>
                    {size} employees
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {filters.companySize && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onChange({ ...filters, companySize: "" })}
                className="h-auto py-1 px-2 text-xs"
              >
                Clear
              </Button>
            )}
          </div>

          {/* Industry */}
          <div className="space-y-3 md:col-span-2">
            <Label htmlFor="industry" className="text-base font-semibold">
              Industry
            </Label>
            <Input
              id="industry"
              placeholder="e.g., Technology, Healthcare, Finance"
              value={filters.industry}
              onChange={(e) =>
                onChange({ ...filters, industry: e.target.value })
              }
            />
          </div>

          {/* Salary Range */}
          <div className="space-y-4 md:col-span-2">
            <Label className="text-base font-semibold">
              Salary Range (USD)
            </Label>
            <div className="px-2">
              <Slider
                min={0}
                max={300000}
                step={5000}
                value={salaryRange}
                onValueChange={handleSalaryChange}
                className="w-full"
              />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Label
                  htmlFor="salaryMin"
                  className="text-xs text-muted-foreground"
                >
                  Minimum
                </Label>
                <Input
                  id="salaryMin"
                  type="number"
                  placeholder="Min"
                  value={filters.salaryMin}
                  onChange={(e) =>
                    onChange({ ...filters, salaryMin: e.target.value })
                  }
                />
              </div>
              <span className="text-muted-foreground pt-6">-</span>
              <div className="flex-1">
                <Label
                  htmlFor="salaryMax"
                  className="text-xs text-muted-foreground"
                >
                  Maximum
                </Label>
                <Input
                  id="salaryMax"
                  type="number"
                  placeholder="Max"
                  value={filters.salaryMax}
                  onChange={(e) =>
                    onChange({ ...filters, salaryMax: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="space-y-3 md:col-span-2">
            <Label className="text-base font-semibold">Required Skills</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Add a skill (e.g., React, Python)"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
              />
              <Button type="button" onClick={handleAddSkill}>
                Add
              </Button>
            </div>
            {filters.skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {filters.skills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="secondary"
                    className="text-sm px-3 py-1"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t">
          <Button onClick={onApply} className="flex-1">
            Apply Filters
          </Button>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
