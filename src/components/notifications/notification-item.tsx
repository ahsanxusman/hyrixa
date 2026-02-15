"use client";

import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";
import {
  Star,
  Briefcase,
  FileText,
  Eye,
  Mail,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

interface NotificationItemProps {
  notification: {
    id: string;
    type: string;
    title: string;
    message: string;
    data?: any;
    link?: string;
    read: boolean;
    createdAt: string;
  };
  onRead: (id: string) => void;
  onClose: () => void;
}

export function NotificationItem({
  notification,
  onRead,
  onClose,
}: NotificationItemProps) {
  const handleClick = async () => {
    if (!notification.read) {
      try {
        await fetch(`/api/notifications/${notification.id}/read`, {
          method: "PATCH",
        });
        onRead(notification.id);
      } catch (error) {
        console.error("Failed to mark as read:", error);
      }
    }
    onClose();
  };

  const getIcon = () => {
    switch (notification.type) {
      case "NEW_MATCH":
        return <Star className="h-5 w-5 text-blue-600" />;
      case "APPLICATION_STATUS":
        return <FileText className="h-5 w-5 text-green-600" />;
      case "NEW_APPLICATION":
        return <Briefcase className="h-5 w-5 text-purple-600" />;
      case "JOB_UPDATE":
        return <AlertCircle className="h-5 w-5 text-amber-600" />;
      case "PROFILE_VIEW":
        return <Eye className="h-5 w-5 text-indigo-600" />;
      case "MESSAGE":
        return <Mail className="h-5 w-5 text-pink-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-gray-600" />;
    }
  };

  const content = (
    <div
      className={`flex gap-3 p-4 hover:bg-accent/50 transition-colors cursor-pointer ${
        !notification.read ? "bg-blue-50/50" : ""
      }`}
      onClick={handleClick}
    >
      <div className="shrink-0 mt-0.5">{getIcon()}</div>
      <div className="grow min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-medium text-sm">{notification.title}</p>
          {!notification.read && (
            <div className="h-2 w-2 rounded-full bg-blue-600 shrink-0 mt-1.5" />
          )}
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
          {notification.message}
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          {formatDistanceToNow(new Date(notification.createdAt), {
            addSuffix: true,
          })}
        </p>
      </div>
    </div>
  );

  if (notification.link) {
    return <Link href={notification.link}>{content}</Link>;
  }

  return content;
}
