"use client";

import { useEffect, useState, useCallback } from "react";

export function useCountdown(expiresAt: Date | null) {
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const calculateRemaining = useCallback(() => {
    if (!expiresAt) return 0;
    const diff = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
    return diff;
  }, [expiresAt]);

  useEffect(() => {
    setRemainingSeconds(calculateRemaining());
    const interval = setInterval(() => {
      const remaining = calculateRemaining();
      setRemainingSeconds(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [calculateRemaining]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const isExpired = remainingSeconds <= 0 && expiresAt !== null;

  return {
    remainingSeconds,
    minutes,
    seconds,
    isExpired,
    display: `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`,
  };
}
