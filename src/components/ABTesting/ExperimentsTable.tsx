// ============================================================================
// SECTION 3 — Experiments Table.
// GET experiment (paginated, searchable, sortable)
// Actions: View Variants, Edit, Delete
// ============================================================================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";
import ComponentCard from "../common/ComponentCard";
import SearchInput from "./SearchInput";
import Pagination from "./Pagination";
import StatusBadge from "./StatusBadge";
import { TableSkeleton } from "./Skeletons";
import ConfirmDialog from "./ConfirmDialog";
import EditExperimentModal from "./EditExperimentModal";
import { experimentService } from "../../services/experiment.service";
import { formatDate } from "../../utils/formatters";
import type { Experiment, ExperimentSortField, SortOrder } from "../../types/abTesting.types";

interface ExperimentsTableProps {
  experiments: Experiment[];
  total: number;
  page: number;
  limit: number;
  isLoading: boolean;
  error: string | null;
  search: string;
  sortBy: ExperimentSortField;
  sortOrder: SortOrder;
  selectedExperimentId: string | null;
  onPageChange: (page: number) => void;
  onSearchChange: (search: string) => void;
  onToggleSort: (field: ExperimentSortField) => void;
  onRefetch: () => void;
  onViewVariants: (experimentId: string) => void;
}

const COLUMNS: { field: ExperimentSortField; label: string }[] = [
  { field: "name", label: "Experiment Name" },
  { field: "campaignName", label: "Campaign" },
  { field: "trafficSplit", label: "Traffic Split" },
  { field: "status", label: "Status" },
  { field: "variantsCount", label: "Variants" },
  { field: "createdAt", label: "Created Date" },
];

const ExperimentsTable: React.FC<ExperimentsTableProps> = ({
  experiments,
  total,
  page,
  limit,
  isLoading,
  error,
  search,
  sortBy,
  sortOrder,
  selectedExperimentId,
  onPageChange,
  onSearchChange,
  onToggleSort,
  onRefetch,
  onViewVariants,
}) => {
  const navigate = useNavigate();
  const [editingExperiment, setEditingExperiment] = useState<Experiment | null>(null);
  const [deletingExperiment, setDeletingExperiment] = useState<Experiment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!deletingExperiment) return;
    setIsDeleting(true);
    try {
      await experimentService.remove(deletingExperiment.id);
      toast.success("Experiment deleted.");
      setDeletingExperiment(null);
      onRefetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete experiment.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ComponentCard title="Experiments" desc="All experiments across your campaigns.">
      <div className="flex flex-wrap items-center justify-end gap-3 mb-4">
        <SearchInput value={search} onChange={onSearchChange} placeholder="Search experiments…" />
      </div>

      {error && <p className="text-sm text-error-500 mb-3">{error}</p>}

      {isLoading ? (
        <TableSkeleton rows={5} columns={7} />
      ) : experiments.length === 0 ? (
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg py-8">
          No experiments found. Create one above to get started.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                {COLUMNS.map((col) => (
                  <th
                    key={col.field}
                    onClick={() => onToggleSort(col.field)}
                    className="cursor-pointer select-none px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400"
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.label}
                      {sortBy === col.field &&
                        (sortOrder === "asc" ? <FiChevronUp size={12} /> : <FiChevronDown size={12} />)}
                    </span>
                  </th>
                ))}
                <th className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {experiments.map((experiment) => (
                <tr
                  key={experiment.id}
                  className={`border-b border-gray-100 dark:border-gray-800 ${
                    selectedExperimentId === experiment.id ? "bg-brand-50 dark:bg-brand-500/10" : ""
                  }`}
                >
                  <td className="px-3 py-3 text-gray-800 dark:text-white/90">{experiment.name}</td>
                  <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{experiment.campaignName}</td>
                  <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{experiment.trafficSplit}%</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={experiment.status} />
                  </td>
                  <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{experiment.variantsCount}</td>
                  <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{formatDate(experiment.createdAt)}</td>
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        className="text-brand-500 hover:text-brand-600 text-sm font-medium"
                        onClick={() => onViewVariants(experiment.id)}
                      >
                        View Variants
                      </button>
                      <button
                        type="button"
                        className="text-brand-500 hover:text-brand-600 text-sm font-medium"
                        onClick={() => navigate(`/ab-testing/${experiment.id}/analytics`)}
                      >
                        View Analytics
                      </button>
                      <button
                        type="button"
                        className="text-brand-500 hover:text-brand-600 text-sm font-medium"
                        onClick={() => setEditingExperiment(experiment)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="text-error-500 hover:text-error-600 text-sm font-medium"
                        onClick={() => setDeletingExperiment(experiment)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} limit={limit} total={total} onPageChange={onPageChange} />

      <EditExperimentModal
        experiment={editingExperiment}
        isOpen={editingExperiment !== null}
        onClose={() => setEditingExperiment(null)}
        onUpdated={onRefetch}
      />

      <ConfirmDialog
        isOpen={deletingExperiment !== null}
        title="Delete Experiment"
        message={
          <>
            Are you sure you want to delete <strong>{deletingExperiment?.name}</strong>? This will also
            remove its variants and cannot be undone.
          </>
        }
        confirmLabel="Delete"
        isSubmitting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingExperiment(null)}
      />
    </ComponentCard>
  );
};

export default ExperimentsTable;
