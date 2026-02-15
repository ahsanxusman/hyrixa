import { db } from "./db";

export type NotificationType =
  | "NEW_MATCH"
  | "JOB_UPDATE"
  | "APPLICATION_STATUS"
  | "NEW_APPLICATION"
  | "PROFILE_VIEW"
  | "MESSAGE"
  | "SYSTEM";

interface CreateNotificationData {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  link?: string;
  sendEmail?: boolean;
}

export async function createNotification(data: CreateNotificationData) {
  const {
    userId,
    type,
    title,
    message,
    data: notificationData,
    link,
    sendEmail: shouldSendEmail = true,
  } = data;

  // Check user preferences
  const preferences = await db.notificationPreferences.findUnique({
    where: { userId },
  });

  // Create in-app notification based on preferences
  const inAppEnabled = getInAppPreference(type, preferences);

  let notification = null;

  if (inAppEnabled) {
    notification = await db.notification.create({
      data: {
        userId,
        type,
        title,
        message,
        data: notificationData,
        link,
      },
    });
  }

  // Send email based on preferences
  const emailEnabled = getEmailPreference(type, preferences);

  if (shouldSendEmail && emailEnabled) {
    await queueEmailNotification({
      userId,
      type,
      title,
      message,
      data: notificationData,
      link,
    });
  }

  return notification; // Add this return statement
}

function getInAppPreference(type: NotificationType, preferences: any): boolean {
  if (!preferences) return true;

  switch (type) {
    case "NEW_MATCH":
      return preferences.inAppNewMatches;
    case "APPLICATION_STATUS":
    case "NEW_APPLICATION":
      return preferences.inAppApplications;
    case "JOB_UPDATE":
      return preferences.inAppJobUpdates;
    case "MESSAGE":
      return preferences.inAppMessages;
    default:
      return true;
  }
}

function getEmailPreference(type: NotificationType, preferences: any): boolean {
  if (!preferences) return true;

  switch (type) {
    case "NEW_MATCH":
      return preferences.emailNewMatches;
    case "APPLICATION_STATUS":
    case "NEW_APPLICATION":
      return preferences.emailApplications;
    case "JOB_UPDATE":
      return preferences.emailJobUpdates;
    case "MESSAGE":
      return preferences.emailMessages;
    default:
      return true;
  }
}

async function queueEmailNotification(data: any) {
  // Queue for background processing
  const { notificationQueue } = await import("./queue");

  await notificationQueue.add("send-notification-email", data);
}

// Specific notification creators
export async function notifyNewMatch(data: {
  userId: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  matchScore: number;
}) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  await createNotification({
    userId: data.userId,
    type: "NEW_MATCH",
    title: "New Job Match!",
    message: `${data.jobTitle} at ${
      data.companyName
    } matches your profile (${Math.round(data.matchScore * 100)}% match)`,
    data: {
      jobId: data.jobId,
      matchScore: data.matchScore,
    },
    link: `/jobs/${data.jobId}`,
  });
}

export async function notifyApplicationStatus(data: {
  userId: string;
  applicationId: string;
  jobTitle: string;
  companyName: string;
  status: string;
  statusMessage: string;
}) {
  await createNotification({
    userId: data.userId,
    type: "APPLICATION_STATUS",
    title: "Application Update",
    message: `Your application to ${data.jobTitle} at ${
      data.companyName
    } has been ${data.status.toLowerCase().replace("_", " ")}`,
    data: {
      applicationId: data.applicationId,
      status: data.status,
    },
    link: `/applications/${data.applicationId}`,
  });
}

export async function notifyNewApplication(data: {
  userId: string;
  applicationId: string;
  candidateName: string;
  jobTitle: string;
  matchScore: number;
}) {
  await createNotification({
    userId: data.userId,
    type: "NEW_APPLICATION",
    title: "New Application Received",
    message: `${data.candidateName} applied to ${data.jobTitle} (${Math.round(
      data.matchScore * 100
    )}% match)`,
    data: {
      applicationId: data.applicationId,
      matchScore: data.matchScore,
    },
    link: `/company/applications/${data.applicationId}`,
  });
}

export async function notifyJobUpdate(data: {
  userIds: string[];
  jobId: string;
  jobTitle: string;
  companyName: string;
  updateType: string;
  updateMessage: string;
}) {
  for (const userId of data.userIds) {
    await createNotification({
      userId,
      type: "JOB_UPDATE",
      title: "Job Update",
      message: `${data.jobTitle} at ${data.companyName} has been updated`,
      data: {
        jobId: data.jobId,
        updateType: data.updateType,
      },
      link: `/jobs/${data.jobId}`,
    });
  }
}
