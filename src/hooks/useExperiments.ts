// ============================================================================
// Data hook for Section 3 (Experiments Table): fetch, paginate, search, sort.
// ============================================================================
import { useCallback, useEffect, useState } from "react";
import { experimentService } from "../services/experiment.service";
import type { Experiment, ExperimentSortField, SortOrder } from "../types/abTesting.types";

const PAGE_SIZE = 10;

interface UseExperimentsResult {
  experiments: Experiment[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  sortBy: ExperimentSortField;
  sortOrder: SortOrder;
  setPage: (page: number) => void;
  toggleSort: (field: ExperimentSortField) => void;
  refetch: () => void;
}

/**
 * @param debouncedSearch - own the raw input state in the parent component
 * via useDebounce, and pass the debounced value here.
 */
export function useExperiments(debouncedSearch: string): UseExperimentsResult {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<ExperimentSortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [refetchToken, setRefetchToken] = useState(0);

  // Reset to page 1 whenever the search term changes.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const fetchExperiments = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await experimentService.list({
        page,
        limit: PAGE_SIZE,
        search: debouncedSearch || undefined,
        sortBy,
        sortOrder,
      });
      setExperiments(response.data);
      setTotal(response.total);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load experiments.");
    } finally {
      setIsLoading(false);
    }
  }, [page, debouncedSearch, sortBy, sortOrder]);

  useEffect(() => {
    fetchExperiments();
  }, [fetchExperiments, refetchToken]);

  const toggleSort = (field: ExperimentSortField) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  return {
    experiments,
    total,
    page,
    limit: PAGE_SIZE,
    isLoading,
    error,
    sortBy,
    sortOrder,
    setPage,
    toggleSort,
    refetch: () => setRefetchToken((t) => t + 1),
  };
}
