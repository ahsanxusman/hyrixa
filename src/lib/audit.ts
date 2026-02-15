import { db } from "./db";
import { headers } from "next/headers";

type AuditAction =
  | "REGISTER"
  | "LOGIN"
  | "LOGOUT"
  | "EMAIL_VERIFICATION_SENT"
  | "EMAIL_VERIFIED"
  | "PASSWORD_RESET_REQUESTED"
  | "PASSWORD_RESET_COMPLETED"
  | "PROFILE_UPDATED"
  | "ACCOUNT_DEACTIVATED"
  | "CV_UPLOADED"
  | "CV_DELETED"
  | "LOGO_UPLOADED"
  | "LOGO_DELETED"
  | "JOB_CREATED"
  | "JOB_UPDATED"
  | "JOB_DELETED"
  | "JOB_PUBLISHED"
  | "JOB_CLOSED"
  | "EXPERIENCE_ADDED"
  | "EXPERIENCE_UPDATED"
  | "EXPERIENCE_DELETED"
  | "EDUCATION_ADDED"
  | "EDUCATION_UPDATED"
  | "EDUCATION_DELETED"
  | "MATCH_REFRESH_QUEUED"
  | "EMBEDDING_QUEUED";

export async function logAudit(
  action: AuditAction,
  userId?: string,
  metadata?: Record<string, any>
) {
  try {
    const headersList = await headers();
    const forwardedFor = headersList.get("x-forwarded-for");
    const realIp = headersList.get("x-real-ip");
    const userAgent = headersList.get("user-agent");

    const ipAddress = forwardedFor?.split(",")[0] ?? realIp ?? null;

    await db.auditLog.create({
      data: {
        userId,
        action,
        ipAddress,
        userAgent,
        metadata: metadata as any,
      },
    });
  } catch (error) {
    console.error("Failed to log audit:", error);
  }
}
