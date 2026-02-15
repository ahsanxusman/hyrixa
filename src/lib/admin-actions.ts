import { db } from "./db";

export async function logAdminAction(data: {
  adminId: string;
  action: string;
  targetType?: string;
  targetId?: string;
  changes?: any;
  reason?: string;
  ipAddress?: string;
}) {
  await db.adminAction.create({
    data,
  });
}
