"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Shield } from "lucide-react";

export function AdminActionsLog() {
  const [actions, setActions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchActions();
  }, []);

  const fetchActions = async () => {
    try {
      const response = await fetch("/api/admin/actions");
      const data = await response.json();

      if (response.ok) {
        setActions(data.actions);
      }
    } catch (error) {
      console.error("Failed to fetch actions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getActionBadge = (action: string) => {
    const variants: Record<string, string> = {
      USER_UPDATE: "bg-blue-100 text-blue-800",
      USER_DELETE: "bg-red-100 text-red-800",
      JOB_DELETE: "bg-red-100 text-red-800",
      BULK_JOB_UPLOAD: "bg-green-100 text-green-800",
    };

    return (
      <Badge className={variants[action] || "bg-gray-100 text-gray-800"}>
        {action.replace("_", " ")}
      </Badge>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Admin Actions Log
        </CardTitle>
        <CardDescription>
          Recent administrative actions on the platform
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Admin</TableHead>
                <TableHead>Target</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : actions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8">
                    No actions logged yet
                  </TableCell>
                </TableRow>
              ) : (
                actions.map((action) => (
                  <TableRow key={action.id}>
                    <TableCell>{getActionBadge(action.action)}</TableCell>
                    <TableCell>
                      {action.admin?.profile?.fullName || action.admin?.email}
                    </TableCell>
                    <TableCell>
                      {action.targetType && (
                        <span className="text-sm">
                          {action.targetType}
                          {action.targetId && (
                            <span className="text-muted-foreground ml-1">
                              ({action.targetId.substring(0, 8)}...)
                            </span>
                          )}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {action.reason || "-"}
                    </TableCell>
                    <TableCell>
                      {format(new Date(action.createdAt), "MMM d, yyyy HH:mm")}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
