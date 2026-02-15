import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

export class SyncErrorLogger {
  async logError(error: {
    syncId?: string;
    source: string;
    operation: string;
    message: string;
    stack?: string;
    metadata?: any;
  }) {
    console.error("[SYNC ERROR]", error);

    // Could integrate with error tracking service like Sentry here
    // await Sentry.captureException(new Error(error.message), {
    //   tags: {
    //     source: error.source,
    //     operation: error.operation,
    //   },
    //   extra: error.metadata,
    // });

    // Store in database for admin review
    if (error.syncId) {
      const sync = await db.externalJobSync.findUnique({
        where: { id: error.syncId },
      });

      if (sync) {
        // Parse existing errors
        let errorsData: { errors: any[] };

        if (sync.errors === null) {
          errorsData = { errors: [] };
        } else if (typeof sync.errors === "string") {
          try {
            errorsData = JSON.parse(sync.errors);
          } catch {
            errorsData = { errors: [] };
          }
        } else {
          errorsData = sync.errors as any;
        }

        // Ensure errors array exists
        if (!errorsData.errors || !Array.isArray(errorsData.errors)) {
          errorsData.errors = [];
        }

        // Add new error
        errorsData.errors.push({
          operation: error.operation,
          message: error.message,
          timestamp: new Date().toISOString(),
        });

        // Update with proper type
        await db.externalJobSync.update({
          where: { id: error.syncId },
          data: {
            errors: errorsData as Prisma.InputJsonValue,
          },
        });
      }
    }
  }

  async getRecentErrors(limit: number = 50) {
    const syncs = await db.externalJobSync.findMany({
      where: {
        errors: {
          not: Prisma.JsonNull,
        },
      },
      orderBy: { startedAt: "desc" },
      take: limit,
    });

    return syncs.map((sync) => {
      let errorsList: any[] = [];

      if (sync.errors) {
        if (typeof sync.errors === "string") {
          try {
            const parsed = JSON.parse(sync.errors);
            errorsList = parsed.errors || [];
          } catch {
            errorsList = [];
          }
        } else {
          errorsList = (sync.errors as any).errors || [];
        }
      }

      return {
        syncId: sync.id,
        source: sync.source,
        startedAt: sync.startedAt,
        errors: errorsList,
      };
    });
  }

  async getSyncErrorCount(): Promise<number> {
    const count = await db.externalJobSync.count({
      where: {
        errors: {
          not: Prisma.JsonNull,
        },
      },
    });

    return count;
  }

  async clearOldErrors(daysOld: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await db.externalJobSync.updateMany({
      where: {
        startedAt: {
          lt: cutoffDate,
        },
        errors: {
          not: Prisma.JsonNull,
        },
      },
      data: {
        errors: Prisma.JsonNull,
      },
    });

    return result.count;
  }
}
