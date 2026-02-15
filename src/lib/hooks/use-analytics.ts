import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function useAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    trackPageView();
  }, [pathname]);

  const trackPageView = async () => {
    try {
      await fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "page_view",
          page: pathname,
          referrer: document.referrer,
        }),
      });
    } catch (error) {
      console.error("Failed to track page view:", error);
    }
  };

  const trackEvent = async (
    event: string,
    properties?: Record<string, any>
  ) => {
    try {
      await fetch("/api/analytics/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event,
          properties,
          page: pathname,
        }),
      });
    } catch (error) {
      console.error("Failed to track event:", error);
    }
  };

  return { trackEvent };
}
