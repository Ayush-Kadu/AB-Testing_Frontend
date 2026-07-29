// ============================================================================
// SECTION 4 — Variants Table.
// Displays all variants for the currently selected experiment.
// Data comes from GET variant?experimentId=:id (see hooks/useVariants.ts)
//
// Each variant is backed by its own cloned campaign (see variantControllers.js
// createVariant). "Design" hands off to the real Campaign Builder for full
// layout/template editing; "Publish"/"Unpublish" toggles the clone's live
// state via PUT variant/:id/publish.
// ============================================================================
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ComponentCard from "../common/ComponentCard";
import Badge from "../ui/badge/Badge";
import { TableSkeleton } from "./Skeletons";
import ConfirmDialog from "./ConfirmDialog";
import EditVariantModal from "./EditVariantModal";
import { variantService } from "../../services/variant.service";
import { computeCtr, computeConversionRate, formatNumber, formatPercent } from "../../utils/formatters";
import type { Experiment, Variant } from "../../types/abTesting.types";

interface VariantsTableProps {
  experiment: Experiment | null;
  variants: Variant[];
  isLoading: boolean;
  error: string | null;
  onRefetch: () => void;
}

const VariantsTable: React.FC<VariantsTableProps> = ({ experiment, variants, isLoading, error, onRefetch }) => {
  const navigate = useNavigate();
  const [editingVariant, setEditingVariant] = useState<Variant | null>(null);
  const [deletingVariant, setDeletingVariant] = useState<Variant | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deletingVariant) return;
    setIsDeleting(true);
    try {
      await variantService.remove(deletingVariant.id);
      toast.success("Variant deleted.");
      setDeletingVariant(null);
      onRefetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete variant.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTogglePublish = async (variant: Variant) => {
    if (!variant.campaignId) {
      toast.error("This variant has no design yet — open it in the Designer first.");
      return;
    }
    setPublishingId(variant.id);
    try {
      await variantService.publish(variant.id, !variant.isPublished);
      toast.success(variant.isPublished ? "Variant unpublished." : "Variant published.");
      onRefetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update publish status.");
    } finally {
      setPublishingId(null);
    }
  };

  return (
    <ComponentCard
      title="Variants"
      desc={experiment ? `Showing variants for "${experiment.name}"` : "Select an experiment from the table above to view its variants."}
    >
      {!experiment ? (
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg py-8">
          No experiment selected yet.
        </p>
      ) : error ? (
        <p className="text-sm text-error-500">{error}</p>
      ) : isLoading ? (
        <TableSkeleton rows={4} columns={10} />
      ) : variants.length === 0 ? (
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg py-8">
          No variants yet for this experiment. Create one above.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800">
                {[
                  "Variant Name",
                  "Status",
                  "Heading",
                  "Weight",
                  "Impressions",
                  "Clicks",
                  "Conversions",
                  "CTR",
                  "Conversion Rate",
                  "Actions",
                ].map((label) => (
                  <th
                    key={label}
                    className="px-3 py-3 text-left text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {variants.map((variant) => {
                const ctr = variant.ctr ?? computeCtr(variant.clicks, variant.impressions);
                const conversionRate =
                  variant.conversionRate ?? computeConversionRate(variant.conversions, variant.clicks);
                const isTogglingThis = publishingId === variant.id;
                return (
                  <tr key={variant.id} className="border-b border-gray-100 dark:border-gray-800">
                    <td className="px-3 py-3 text-gray-800 dark:text-white/90">{variant.name}</td>
                    <td className="px-3 py-3">
                      <Badge color={variant.isPublished ? "success" : "light"} size="sm">
                        {variant.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{variant.heading}</td>
                    <td className="px-3 py-3 text-gray-600 dark:text-gray-300">{variant.weight}%</td>
                    <td className="px-3 py-3 text-gray-600 dark:text-gray-300 tabular-nums">
                      {formatNumber(variant.impressions)}
                    </td>
                    <td className="px-3 py-3 text-gray-600 dark:text-gray-300 tabular-nums">
                      {formatNumber(variant.clicks)}
                    </td>
                    <td className="px-3 py-3 text-gray-600 dark:text-gray-300 tabular-nums">
                      {formatNumber(variant.conversions)}
                    </td>
                    <td className="px-3 py-3 text-gray-600 dark:text-gray-300 tabular-nums">{formatPercent(ctr)}</td>
                    <td className="px-3 py-3 text-gray-600 dark:text-gray-300 tabular-nums">
                      {formatPercent(conversionRate)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          className="text-brand-500 hover:text-brand-600 text-sm font-medium disabled:opacity-50"
                          disabled={!variant.campaignId}
                          title={variant.campaignId ? undefined : "No design linked to this variant."}
                          onClick={() => navigate(`/campaign/${variant.campaignId}/builder`)}
                        >
                          Design
                        </button>
                        <button
                          type="button"
                          className="text-brand-500 hover:text-brand-600 text-sm font-medium"
                          onClick={() => setEditingVariant(variant)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="text-sm font-medium disabled:opacity-50 text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white"
                          disabled={isTogglingThis || !variant.campaignId}
                          onClick={() => handleTogglePublish(variant)}
                        >
                          {isTogglingThis ? "Saving…" : variant.isPublished ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          className="text-error-500 hover:text-error-600 text-sm font-medium"
                          onClick={() => setDeletingVariant(variant)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <EditVariantModal
        variant={editingVariant}
        isOpen={editingVariant !== null}
        onClose={() => setEditingVariant(null)}
        onUpdated={onRefetch}
      />

      <ConfirmDialog
        isOpen={deletingVariant !== null}
        title="Delete Variant"
        message={
          <>
            Are you sure you want to delete <strong>{deletingVariant?.name}</strong>? This cannot be undone.
          </>
        }
        confirmLabel="Delete"
        isSubmitting={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeletingVariant(null)}
      />
    </ComponentCard>
  );
};

export default VariantsTable;
