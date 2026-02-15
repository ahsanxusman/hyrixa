"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Database,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

export function ExternalJobsSync() {
  const [stats, setStats] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const [syncConfig, setSyncConfig] = useState({
    source: "ALL",
    queries: "Software Engineer\nProduct Manager\nData Scientist",
    location: "",
    remote: "all",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);

      const [statsRes, historyRes] = await Promise.all([
        fetch("/api/admin/sync/stats"),
        fetch("/api/admin/sync/history?limit=10"),
      ]);

      const statsData = await statsRes.json();
      const historyData = await historyRes.json();

      setStats(statsData);
      setHistory(historyData.history);
    } catch (error) {
      console.error("Failed to fetch sync data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTriggerSync = async () => {
    try {
      setIsSyncing(true);

      const queries = syncConfig.queries
        .split("\n")
        .map((q) => q.trim())
        .filter(Boolean);

      if (queries.length === 0) {
        toast("Validation error", {
          description: "Please enter at least one search query",
        });
        return;
      }

      const response = await fetch("/api/admin/sync/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: syncConfig.source === "ALL" ? undefined : syncConfig.source,
          queries,
          location: syncConfig.location || undefined,
          remote:
            syncConfig.remote === "all"
              ? undefined
              : syncConfig.remote === "true",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to trigger sync");
      }

      toast("Sync triggered!", {
        description: `Syncing ${queries.length} queries. Check history below for progress.`,
      });

      // Refresh data after a delay
      setTimeout(fetchData, 2000);
    } catch (error: any) {
      toast("Sync failed", {
        description: error.message,
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { color: string; icon: any }> = {
      RUNNING: { color: "bg-blue-100 text-blue-800", icon: RefreshCw },
      COMPLETED: { color: "bg-green-100 text-green-800", icon: CheckCircle2 },
      FAILED: { color: "bg-red-100 text-red-800", icon: XCircle },
      PARTIAL: { color: "bg-amber-100 text-amber-800", icon: Clock },
    };

    const config = variants[status] || variants.RUNNING;
    const Icon = config.icon;

    return (
      <Badge className={config.color}>
        <Icon className="h-3 w-3 mr-1" />
        {status}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Database className="h-8 w-8 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">
                  {stats.totalJobsImported.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Jobs Imported</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">
                  {stats.totalJobsUpdated.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground">Jobs Updated</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{stats.successfulSyncs}</p>
                <p className="text-sm text-muted-foreground">
                  Successful Syncs
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Last Sync</p>
                <p className="text-xs text-muted-foreground">
                  {stats.lastSyncAt
                    ? format(new Date(stats.lastSyncAt), "MMM d, HH:mm")
                    : "Never"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Jobs by Source */}
      {stats.jobsBySource && Object.keys(stats.jobsBySource).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Active Jobs by Source</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {Object.entries(stats.jobsBySource).map(([source, count]) => (
                <Badge
                  key={source}
                  variant="secondary"
                  className="text-sm px-3 py-1"
                >
                  {source}: {count as number}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Trigger Sync */}
      <Card>
        <CardHeader>
          <CardTitle>Trigger Manual Sync</CardTitle>
          <CardDescription>
            Manually trigger a job sync from external sources
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertDescription>
              This will fetch jobs from external sources and import them into
              the database. The process runs in the background and may take
              several minutes.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Source</Label>
              <Select
                value={syncConfig.source}
                onValueChange={(value) =>
                  setSyncConfig({ ...syncConfig, source: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Sources</SelectItem>
                  <SelectItem value="LINKEDIN">LinkedIn Only</SelectItem>
                  <SelectItem value="INDEED">Indeed Only</SelectItem>
                  <SelectItem value="GLASSDOOR">Glassdoor Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Remote Filter</Label>
              <Select
                value={syncConfig.remote}
                onValueChange={(value) =>
                  setSyncConfig({ ...syncConfig, remote: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Jobs</SelectItem>
                  <SelectItem value="true">Remote Only</SelectItem>
                  <SelectItem value="false">On-site Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Location (Optional)</Label>
            <Input
              placeholder="e.g., San Francisco, CA"
              value={syncConfig.location}
              onChange={(e) =>
                setSyncConfig({ ...syncConfig, location: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label>Search Queries (one per line)</Label>
            <Textarea
              rows={6}
              placeholder="Software Engineer&#10;Product Manager&#10;Data Scientist"
              value={syncConfig.queries}
              onChange={(e) =>
                setSyncConfig({ ...syncConfig, queries: e.target.value })
              }
            />
            <p className="text-xs text-muted-foreground">
              Enter one job title per line. Each query will fetch up to 10 jobs.
            </p>
          </div>

          <Button
            onClick={handleTriggerSync}
            disabled={isSyncing}
            className="w-full"
          >
            {isSyncing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Syncing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Trigger Sync
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Sync History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Sync History</CardTitle>
            <Button variant="outline" size="sm" onClick={fetchData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
          <CardDescription>Recent job sync operations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Query</TableHead>
                  <TableHead>Imported</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead>Errors</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Duration</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No sync history yet
                    </TableCell>
                  </TableRow>
                ) : (
                  history.map((sync) => {
                    const duration = sync.completedAt
                      ? Math.round(
                          (new Date(sync.completedAt).getTime() -
                            new Date(sync.startedAt).getTime()) /
                            1000
                        )
                      : null;

                    return (
                      <TableRow key={sync.id}>
                        <TableCell>{getStatusBadge(sync.status)}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{sync.source}</Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {sync.searchQuery || "-"}
                        </TableCell>
                        <TableCell className="text-green-600 font-medium">
                          {sync.jobsImported}
                        </TableCell>
                        <TableCell className="text-blue-600 font-medium">
                          {sync.jobsUpdated}
                        </TableCell>
                        <TableCell>
                          {sync.errors &&
                          JSON.parse(sync.errors).errors?.length > 0 ? (
                            <Badge variant="destructive">
                              {JSON.parse(sync.errors).errors.length}
                            </Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          {format(new Date(sync.startedAt), "MMM d, HH:mm")}
                        </TableCell>
                        <TableCell>
                          {duration
                            ? `${duration}s`
                            : sync.status === "RUNNING"
                            ? "Running..."
                            : "-"}
                        </TableCell>
                        <TableCell>
                          {sync.errors ? (
                            <Badge variant="destructive">
                              {typeof sync.errors === "string"
                                ? JSON.parse(sync.errors).errors?.length || 0
                                : (sync.errors as any).errors?.length || 0}
                            </Badge>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
