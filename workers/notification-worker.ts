import { Worker } from "bullmq";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import {
  getNewMatchEmailTemplate,
  getApplicationStatusEmailTemplate,
  getNewApplicationEmailTemplate,
  getJobUpdateEmailTemplate,
} from "@/lib/email-templates";
import Redis from "ioredis";

const connection = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
  {
    maxRetriesPerRequest: null,
  }
);

const worker = new Worker(
  "notifications",
  async (job) => {
    const { userId, type, data, link } = job.data;

    console.log(`Processing notification email: ${type} for user ${userId}`);

    try {
      // Get user
      const user = await db.user.findUnique({
        where: { id: userId },
        include: {
          profile: true,
        },
      });

      if (!user || !user.email) {
        throw new Error("User not found");
      }

      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
      const fullLink = link ? `${appUrl}${link}` : appUrl;

      let emailTemplate;

      switch (type) {
        case "NEW_MATCH":
          emailTemplate = getNewMatchEmailTemplate({
            userName: user.profile?.fullName || user.email,
            jobTitle: data.jobTitle,
            companyName: data.companyName,
            matchScore: data.matchScore,
            jobUrl: fullLink,
          });
          break;

        case "APPLICATION_STATUS":
          emailTemplate = getApplicationStatusEmailTemplate({
            userName: user.profile?.fullName || user.email,
            jobTitle: data.jobTitle,
            companyName: data.companyName,
            status: data.status,
            statusMessage: data.statusMessage,
            applicationUrl: fullLink,
          });
          break;

        case "NEW_APPLICATION":
          emailTemplate = getNewApplicationEmailTemplate({
            companyName: user.profile?.companyName || "Company",
            candidateName: data.candidateName,
            jobTitle: data.jobTitle,
            matchScore: data.matchScore,
            applicationUrl: fullLink,
          });
          break;

        case "JOB_UPDATE":
          emailTemplate = getJobUpdateEmailTemplate({
            userName: user.profile?.fullName || user.email,
            jobTitle: data.jobTitle,
            companyName: data.companyName,
            updateType: data.updateType,
            updateMessage: data.updateMessage,
            jobUrl: fullLink,
          });
          break;

        default:
          console.log(`Unknown notification type: ${type}`);
          return;
      }

      // Send email
      await sendEmail({
        to: user.email,
        subject: emailTemplate.subject,
        html: emailTemplate.html,
        text: emailTemplate.text,
      });

      // Mark as sent
      await db.notification.updateMany({
        where: {
          userId,
          type,
          emailSent: false,
          createdAt: { gte: new Date(Date.now() - 60000) }, // Last minute
        },
        data: {
          emailSent: true,
        },
      });

      console.log(`Successfully sent ${type} email to ${user.email}`);
    } catch (error) {
      console.error("Failed to send notification email:", error);
      throw error;
    }
  },
  { connection }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});

console.log("Notification worker started");
