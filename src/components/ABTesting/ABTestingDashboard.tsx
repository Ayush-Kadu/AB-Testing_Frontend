// ============================================================================
// A/B Testing — composes all four sections: Create Experiment, Create
// Variant, Experiments Table, Variants Table.
// (Toasts render via the app's global <ToastContainer/> already mounted in
// App.tsx — no local toast provider needed here.)
// ============================================================================
import { useMemo, useState } from "react";
import CreateExperimentForm from "./CreateExperimentForm";
import CreateVariantForm from "./CreateVariantForm";
import ExperimentsTable from "./ExperimentsTable";
import VariantsTable from "./VariantsTable";
import { useExperiments } from "../../hooks/useExperiments";
import { useVariants } from "../../hooks/useVariants";
import { useDebounce } from "../../hooks/useDebounce";
import type { Experiment } from "../../types/abTesting.types";

const ABTestingDashboard: React.FC = () => {
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 400);

  const {
    experiments,
    total,
    page,
    limit,
    isLoading: isLoadingExperiments,
    error: experimentsError,
    sortBy,
    sortOrder,
    setPage,
    toggleSort,
    refetch: refetchExperiments,
  } = useExperiments(debouncedSearch);

  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);

  const {
    variants,
    isLoading: isLoadingVariants,
    error: variantsError,
    refetch: refetchVariants,
  } = useVariants(selectedExperiment?.id ?? null);

  const experimentOptions = useMemo(
    () => experiments.slice().sort((a, b) => a.name.localeCompare(b.name)),
    [experiments]
  );

  const handleExperimentChangeFromForm = (experimentId: string) => {
    const found = experiments.find((e) => e.id === experimentId) ?? null;
    setSelectedExperiment(found);
  };

  const handleViewVariants = (experimentId: string) => {
    const found = experiments.find((e) => e.id === experimentId) ?? null;
    setSelectedExperiment(found);
    document.getElementById("ab-variants-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <CreateExperimentForm onCreated={refetchExperiments} />
        <CreateVariantForm
          experiments={experimentOptions}
          isLoadingExperiments={isLoadingExperiments}
          selectedExperimentId={selectedExperiment?.id ?? ""}
          onExperimentChange={handleExperimentChangeFromForm}
          onCreated={refetchVariants}
        />
      </div>

      <ExperimentsTable
        experiments={experiments}
        total={total}
        page={page}
        limit={limit}
        isLoading={isLoadingExperiments}
        error={experimentsError}
        search={searchInput}
        sortBy={sortBy}
        sortOrder={sortOrder}
        selectedExperimentId={selectedExperiment?.id ?? null}
        onPageChange={setPage}
        onSearchChange={setSearchInput}
        onToggleSort={toggleSort}
        onRefetch={refetchExperiments}
        onViewVariants={handleViewVariants}
      />

      <div id="ab-variants-section">
        <VariantsTable
          experiment={selectedExperiment}
          variants={variants}
          isLoading={isLoadingVariants}
          error={variantsError}
          onRefetch={refetchVariants}
        />
      </div>
    </div>
  );
};

export default ABTestingDashboard;
