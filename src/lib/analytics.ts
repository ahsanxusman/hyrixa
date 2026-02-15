import { db } from "./db";

export type AnalyticsEvent =
  | "page_view"
  | "job_search"
  | "job_view"
  | "job_apply"
  | "job_save"
  | "profile_view"
  | "cv_upload"
  | "match_view"
  | "application_submit"
  | "user_signup"
  | "user_login";

interface TrackEventData {
  userId?: string;
  sessionId?: string;
  event: AnalyticsEvent;
  properties?: Record<string, any>;
  page?: string;
  referrer?: string;
  userAgent?: string;
  ipAddress?: string;
}

export async function trackEvent(data: TrackEventData) {
  try {
    await db.analyticsEvent.create({
      data: {
        userId: data.userId,
        sessionId: data.sessionId,
        event: data.event,
        properties: data.properties,
        page: data.page,
        referrer: data.referrer,
        userAgent: data.userAgent,
        ipAddress: data.ipAddress,
      },
    });
  } catch (error) {
    console.error("Failed to track event:", error);
  }
}

export async function updateDailyStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  // Get counts
  const [
    totalUsers,
    newUsers,
    activeUsers,
    totalJobs,
    newJobs,
    activeJobs,
    totalApplications,
    newApplications,
    totalSearches,
    totalJobViews,
    avgMatchScore,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({
      where: {
        createdAt: {
          gte: yesterday,
          lt: today,
        },
      },
    }),
    db.analyticsEvent
      .findMany({
        where: {
          createdAt: {
            gte: yesterday,
            lt: today,
          },
        },
        select: { userId: true },
        distinct: ["userId"],
      })
      .then((events) => events.length),
    db.job.count(),
    db.job.count({
      where: {
        createdAt: {
          gte: yesterday,
          lt: today,
        },
      },
    }),
    db.job.count({
      where: { status: "ACTIVE" },
    }),
    db.application.count(),
    db.application.count({
      where: {
        createdAt: {
          gte: yesterday,
          lt: today,
        },
      },
    }),
    db.analyticsEvent.count({
      where: {
        event: "job_search",
        createdAt: {
          gte: yesterday,
          lt: today,
        },
      },
    }),
    db.analyticsEvent.count({
      where: {
        event: "job_view",
        createdAt: {
          gte: yesterday,
          lt: today,
        },
      },
    }),
    db.match
      .aggregate({
        _avg: { score: true },
        where: {
          createdAt: {
            gte: yesterday,
            lt: today,
          },
        },
      })
      .then((result) => result._avg.score),
  ]);

  // Calculate conversion rate
  const conversionRate =
    totalJobViews > 0 ? (newApplications / totalJobViews) * 100 : 0;

  // Upsert daily stats
  await db.dailyStats.upsert({
    where: { date: yesterday },
    create: {
      date: yesterday,
      totalUsers,
      newUsers,
      activeUsers,
      totalJobs,
      newJobs,
      activeJobs,
      totalApplications,
      newApplications,
      totalSearches,
      totalJobViews,
      avgMatchScore,
      conversionRate,
    },
    update: {
      totalUsers,
      newUsers,
      activeUsers,
      totalJobs,
      newJobs,
      activeJobs,
      totalApplications,
      newApplications,
      totalSearches,
      totalJobViews,
      avgMatchScore,
      conversionRate,
    },
  });
}

export async function getDashboardStats() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    totalUsers,
    totalCandidates,
    totalCompanies,
    totalJobs,
    activeJobs,
    totalApplications,
    pendingApplications,
    totalMatches,
    recentStats,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: "CANDIDATE" } }),
    db.user.count({ where: { role: "COMPANY" } }),
    db.job.count(),
    db.job.count({ where: { status: "ACTIVE" } }),
    db.application.count(),
    db.application.count({ where: { status: "PENDING" } }),
    db.match.count(),
    db.dailyStats.findMany({
      where: {
        date: {
          gte: thirtyDaysAgo,
        },
      },
      orderBy: { date: "asc" },
    }),
  ]);

  return {
    totalUsers,
    totalCandidates,
    totalCompanies,
    totalJobs,
    activeJobs,
    totalApplications,
    pendingApplications,
    totalMatches,
    recentStats,
  };
}

export async function getTopJobs(limit: number = 10) {
  const result = await db.analyticsEvent.groupBy({
    by: ["properties"],
    where: {
      event: "job_view",
    },
    _count: {
      id: true,
    },
    orderBy: {
      _count: {
        id: "desc",
      },
    },
    take: limit,
  });

  const jobIds = result
    .map((r) => (r.properties as any)?.jobId)
    .filter(Boolean);

  const jobs = await db.job.findMany({
    where: {
      id: { in: jobIds },
    },
    include: {
      companyProfile: {
        select: {
          companyName: true,
          companyLogo: true,
        },
      },
    },
  });

  return result
    .map((r) => {
      const jobId = (r.properties as any)?.jobId;
      const job = jobs.find((j) => j.id === jobId);
      return {
        job,
        views: r._count.id,
      };
    })
    .filter((item) => item.job);
}
