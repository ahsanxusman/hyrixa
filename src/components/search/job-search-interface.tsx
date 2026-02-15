"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { SearchFilters } from "./search-filters";
import { JobSearchResults } from "./job-search-results";
import { useDebounce } from "@/lib/hooks/use-debounce";

export function JobSearchInterface() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showFilters, setShowFilters] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const debouncedQuery = useDebounce(searchQuery, 500);

  const [filters, setFilters] = useState({
    jobType: searchParams.getAll("jobType"),
    experienceLevel: searchParams.getAll("experienceLevel"),
    location: searchParams.get("location") || "",
    remote: searchParams.get("remote") === "true",
    salaryMin: searchParams.get("salaryMin") || "",
    salaryMax: searchParams.get("salaryMax") || "",
    skills: searchParams.getAll("skills"),
    companySize: searchParams.get("companySize") || "",
    industry: searchParams.get("industry") || "",
    source: searchParams.get("source") || "",
  });

  useEffect(() => {
    updateURL();
  }, [debouncedQuery, filters]);

  const updateURL = () => {
    const params = new URLSearchParams();

    if (debouncedQuery) params.set("q", debouncedQuery);

    filters.jobType.forEach((type) => params.append("jobType", type));
    filters.experienceLevel.forEach((level) =>
      params.append("experienceLevel", level)
    );

    if (filters.location) params.set("location", filters.location);
    if (filters.remote) params.set("remote", "true");
    if (filters.salaryMin) params.set("salaryMin", filters.salaryMin);
    if (filters.salaryMax) params.set("salaryMax", filters.salaryMax);
    if (filters.companySize) params.set("companySize", filters.companySize);
    if (filters.industry) params.set("industry", filters.industry);
    if (filters.source) params.set("source", filters.source);

    filters.skills.forEach((skill) => params.append("skills", skill));

    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handleApplyFilters = () => {
    updateURL();
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    setFilters({
      jobType: [],
      experienceLevel: [],
      location: "",
      remote: false,
      salaryMin: "",
      salaryMax: "",
      skills: [],
      companySize: "",
      industry: "",
      source: "",
    });
    setSearchQuery("");
  };

  const activeFilterCount =
    filters.jobType.length +
    filters.experienceLevel.length +
    (filters.location ? 1 : 0) +
    (filters.remote ? 1 : 0) +
    (filters.salaryMin ? 1 : 0) +
    (filters.salaryMax ? 1 : 0) +
    filters.skills.length +
    (filters.companySize ? 1 : 0) +
    (filters.industry ? 1 : 0) +
    (filters.source ? 1 : 0);

  const getSourceLabel = (source: string) => {
    const labels: Record<string, string> = {
      INTERNAL: "Our Platform",
      LINKEDIN: "LinkedIn",
      INDEED: "Indeed",
      GLASSDOOR: "Glassdoor",
      EXTERNAL: "External Sites",
    };
    return labels[source] || source;
  };

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <div className="relative grow">
              <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search jobs by title, skills, or company (e.g., 'Senior React Developer')"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 text-lg"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              size="lg"
              onClick={() => setShowFilters(!showFilters)}
              className="relative"
            >
              <SlidersHorizontal className="h-5 w-5 mr-2" />
              Filters
              {activeFilterCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold">
                  {activeFilterCount}
                </span>
              )}
            </Button>
          </div>

          {/* Filter Tags */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {/* Source Filter */}
              {filters.source && (
                <FilterTag
                  label={`Source: ${getSourceLabel(filters.source)}`}
                  onRemove={() => setFilters({ ...filters, source: "" })}
                />
              )}

              {/* Job Type Filters */}
              {filters.jobType.map((type) => (
                <FilterTag
                  key={type}
                  label={type.replace("_", " ")}
                  onRemove={() =>
                    setFilters({
                      ...filters,
                      jobType: filters.jobType.filter((t) => t !== type),
                    })
                  }
                />
              ))}

              {/* Experience Level Filters */}
              {filters.experienceLevel.map((level) => (
                <FilterTag
                  key={level}
                  label={level.replace("_", " ")}
                  onRemove={() =>
                    setFilters({
                      ...filters,
                      experienceLevel: filters.experienceLevel.filter(
                        (l) => l !== level
                      ),
                    })
                  }
                />
              ))}

              {/* Location Filter */}
              {filters.location && (
                <FilterTag
                  label={`Location: ${filters.location}`}
                  onRemove={() => setFilters({ ...filters, location: "" })}
                />
              )}

              {/* Remote Filter */}
              {filters.remote && (
                <FilterTag
                  label="Remote"
                  onRemove={() => setFilters({ ...filters, remote: false })}
                />
              )}

              {/* Salary Filters */}
              {filters.salaryMin && (
                <FilterTag
                  label={`Min Salary: $${parseInt(
                    filters.salaryMin
                  ).toLocaleString()}`}
                  onRemove={() => setFilters({ ...filters, salaryMin: "" })}
                />
              )}

              {filters.salaryMax && (
                <FilterTag
                  label={`Max Salary: $${parseInt(
                    filters.salaryMax
                  ).toLocaleString()}`}
                  onRemove={() => setFilters({ ...filters, salaryMax: "" })}
                />
              )}

              {/* Company Size Filter */}
              {filters.companySize && (
                <FilterTag
                  label={`Company: ${filters.companySize}`}
                  onRemove={() => setFilters({ ...filters, companySize: "" })}
                />
              )}

              {/* Industry Filter */}
              {filters.industry && (
                <FilterTag
                  label={`Industry: ${filters.industry}`}
                  onRemove={() => setFilters({ ...filters, industry: "" })}
                />
              )}

              {/* Skills Filters */}
              {filters.skills.map((skill) => (
                <FilterTag
                  key={skill}
                  label={skill}
                  onRemove={() =>
                    setFilters({
                      ...filters,
                      skills: filters.skills.filter((s) => s !== skill),
                    })
                  }
                />
              ))}

              {/* Clear All Button */}
              {activeFilterCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearFilters}
                  className="h-7"
                >
                  Clear all
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Filters Panel */}
      {showFilters && (
        <SearchFilters
          filters={filters}
          onChange={setFilters}
          onApply={handleApplyFilters}
          onClose={() => setShowFilters(false)}
        />
      )}

      {/* Results */}
      <JobSearchResults />
    </div>
  );
}

function FilterTag({
  label,
  onRemove,
}: {
  label: string;
  onRemove: () => void;
}) {
  return (
    <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1">
      <span>{label}</span>
      <button
        onClick={onRemove}
        className="hover:bg-primary/20 rounded-full p-0.5 ml-1"
      >
        <X className="h-3 w-3" />
      </button>
    </Badge>
  );
}
