export async function trackExternalJobClick(
  jobId: string,
  source: string,
  externalUrl: string
) {
  try {
    await fetch("/api/external/track-click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId,
        source,
        externalUrl,
      }),
    });
  } catch (error) {
    console.error("Failed to track external click:", error);
  }
}
