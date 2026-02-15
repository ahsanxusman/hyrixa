"use client";

import { useEffect, useRef } from "react";

export function ViewTracker({ jobId }: { jobId: string }) {
  const startTime = useRef(Date.now());

  useEffect(() => {
    return () => {
      const duration = Math.floor((Date.now() - startTime.current) / 1000);

      // Track view on unmount
      fetch(`/api/jobs/${jobId}/view`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duration }),
      }).catch(console.error);
    };
  }, [jobId]);

  return null;
}
