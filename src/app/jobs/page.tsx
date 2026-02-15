import { JobSearchInterface } from "@/components/search/job-search-interface";

export default function JobsPage() {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Find Your Dream Job</h1>
          <p className="text-muted-foreground text-lg">
            AI-powered job search with semantic understanding
          </p>
        </div>

        <JobSearchInterface />
      </div>
    </div>
  );
}
