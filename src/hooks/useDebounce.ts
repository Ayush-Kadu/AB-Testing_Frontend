// ============================================================================
// Generic debounce hook — used to debounce the experiments table search input.
// ============================================================================
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delayMs = 400): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
