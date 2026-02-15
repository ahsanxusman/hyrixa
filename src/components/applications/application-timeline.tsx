"use client";

import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  Circle,
  CheckCircle2,
  Clock,
  Star,
  Calendar,
  MessageSquare,
  XCircle,
  Award,
} from "lucide-react";

interface TimelineItem {
  status: string;
  notes?: string;
  createdAt: string;
}

interface ApplicationTimelineProps {
  timeline: TimelineItem[];
}

export function ApplicationTimeline({ timeline }: ApplicationTimelineProps) {
  const getStatusIcon = (status: string, index: number) => {
    const isLatest = index === 0;
    const iconClass = isLatest ? "text-primary" : "text-muted-foreground";

    switch (status) {
      case "PENDING":
        return <Clock className={`h-5 w-5 ${iconClass}`} />;
      case "REVIEWING":
        return <MessageSquare className={`h-5 w-5 ${iconClass}`} />;
      case "SHORTLISTED":
        return <Star className={`h-5 w-5 ${iconClass}`} />;
      case "INTERVIEW_SCHEDULED":
        return <Calendar className={`h-5 w-5 ${iconClass}`} />;
      case "INTERVIEWED":
        return <CheckCircle2 className={`h-5 w-5 ${iconClass}`} />;
      case "OFFER_EXTENDED":
        return <Award className={`h-5 w-5 ${iconClass}`} />;
      case "ACCEPTED":
        return <CheckCircle2 className={`h-5 w-5 text-green-600`} />;
      case "REJECTED":
        return <XCircle className={`h-5 w-5 text-red-600`} />;
      case "WITHDRAWN":
        return <XCircle className={`h-5 w-5 ${iconClass}`} />;
      default:
        return <Circle className={`h-5 w-5 ${iconClass}`} />;
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: "bg-gray-100 text-gray-800",
      REVIEWING: "bg-blue-100 text-blue-800",
      SHORTLISTED: "bg-purple-100 text-purple-800",
      INTERVIEW_SCHEDULED: "bg-indigo-100 text-indigo-800",
      INTERVIEWED: "bg-cyan-100 text-cyan-800",
      OFFER_EXTENDED: "bg-green-100 text-green-800",
      ACCEPTED: "bg-green-100 text-green-800",
      REJECTED: "bg-red-100 text-red-800",
      WITHDRAWN: "bg-gray-100 text-gray-800",
    };

    return colors[status] || colors.PENDING;
  };

  return (
    <div className="space-y-6">
      {timeline.map((item, index) => (
        <div key={index} className="flex gap-4">
          {/* Icon */}
          <div className="flex flex-col items-center">
            <div className="flex items-center justify-center h-10 w-10 rounded-full border-2 border-primary bg-background">
              {getStatusIcon(item.status, index)}
            </div>
            {index < timeline.length - 1 && (
              <div className="w-0.5 h-full bg-border mt-2" />
            )}
          </div>

          {/* Content */}
          <div className="grow pb-8">
            <div className="flex items-center gap-2 mb-1">
              <Badge className={getStatusColor(item.status)}>
                {item.status.replace("_", " ")}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {format(new Date(item.createdAt), "MMM d, yyyy")}
              </span>
            </div>

            <p className="text-sm text-muted-foreground mt-1">
              {format(new Date(item.createdAt), "h:mm a")}
            </p>

            {item.notes && (
              <p className="text-sm mt-2 text-muted-foreground">{item.notes}</p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
