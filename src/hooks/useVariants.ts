// ============================================================================
// Data hook for Section 4 (Variants Table): fetch variants for the selected
// experiment.
// ============================================================================
import { useCallback, useEffect, useState } from "react";
import { variantService } from "../services/variant.service";
import type { Variant } from "../types/abTesting.types";

interface UseVariantsResult {
  variants: Variant[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useVariants(experimentId: string | null): UseVariantsResult {
  const [variants, setVariants] = useState<Variant[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refetchToken, setRefetchToken] = useState(0);

  const fetchVariants = useCallback(async () => {
    if (!experimentId) {
      setVariants([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await variantService.listByExperiment(experimentId);
      setVariants(data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load variants.");
    } finally {
      setIsLoading(false);
    }
  }, [experimentId]);

  useEffect(() => {
    fetchVariants();
  }, [fetchVariants, refetchToken]);

  return {
    variants,
    isLoading,
    error,
    refetch: () => setRefetchToken((t) => t + 1),
  };
}
