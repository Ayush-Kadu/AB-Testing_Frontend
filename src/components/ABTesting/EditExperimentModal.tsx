// ============================================================================
// Edit Experiment modal (Section 3 — "Edit" action).
// Built on the app's existing Modal (components/ui/modal).
// PUT experiment/:id
// ============================================================================
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Select from "../form/Select";
import { experimentService } from "../../services/experiment.service";
import { campaignService } from "../../services/campaign.service";
import { validateExperimentForm, hasErrors, type FormErrors } from "../../utils/validators";
import type { Campaign, Experiment, ExperimentStatus, UpdateExperimentPayload } from "../../types/abTesting.types";
import { EXPERIMENT_STATUS_OPTIONS } from "../../types/abTesting.types";

interface EditExperimentModalProps {
  experiment: Experiment | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

const EditExperimentModal: React.FC<EditExperimentModalProps> = ({ experiment, isOpen, onClose, onUpdated }) => {
  const [form, setForm] = useState<UpdateExperimentPayload>({
    name: "",
    campaignId: "",
    trafficSplit: 50,
    status: "draft",
  });
  const [errors, setErrors] = useState<FormErrors<UpdateExperimentPayload>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(false);
  const [campaignsError, setCampaignsError] = useState<string | null>(null);

  useEffect(() => {
    if (!experiment) return;
    setForm({
      name: experiment.name,
      campaignId: experiment.campaignId,
      trafficSplit: experiment.trafficSplit,
      status: experiment.status,
    });
    setErrors({});
  }, [experiment]);

  useEffect(() => {
    if (!isOpen) return;
    setIsLoadingCampaigns(true);
    setCampaignsError(null);
    campaignService
      .list()
      .then(setCampaigns)
      .catch((err: any) => {
        setCampaigns([]);
        setCampaignsError(err?.response?.data?.message || "Failed to load campaigns.");
      })
      .finally(() => setIsLoadingCampaigns(false));
  }, [isOpen]);

  if (!experiment) return null;

  const updateField = <K extends keyof UpdateExperimentPayload>(field: K, value: UpdateExperimentPayload[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async () => {
    const validationErrors = validateExperimentForm(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setIsSubmitting(true);
    try {
      await experimentService.update(experiment.id, form);
      toast.success("Experiment updated successfully.");
      onUpdated();
      onClose();
    } catch (err: any) {
      const fieldErrors = err?.response?.data?.errors;
      if (fieldErrors) setErrors(fieldErrors);
      toast.error(err?.response?.data?.message || "Failed to update experiment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[520px] p-6 lg:p-8">
      <h4 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">Edit Experiment</h4>

      <div className="space-y-5">
        <div>
          <Label htmlFor="edit-experiment-name">Experiment Name</Label>
          <Input
            id="edit-experiment-name"
            type="text"
            value={form.name}
            onChange={(e) => updateField("name", e.target.value)}
            disabled={isSubmitting}
            error={Boolean(errors.name)}
            hint={errors.name}
          />
        </div>

        <div>
          <Label htmlFor="edit-experiment-campaign">Campaign</Label>
          <Select
            key={`edit-campaign-${experiment.id}-${form.campaignId}-${campaigns.length}`}
            options={campaigns.map((c) => ({ value: c.id, label: c.name }))}
            defaultValue={form.campaignId}
            placeholder={isLoadingCampaigns ? "Loading campaigns…" : "Select a campaign"}
            onChange={(value) => updateField("campaignId", value)}
          />
          {errors.campaignId && <p className="mt-1.5 text-xs text-error-500">{errors.campaignId}</p>}
          {campaignsError && <p className="mt-1.5 text-xs text-error-500">{campaignsError}</p>}
          {!isLoadingCampaigns && !campaignsError && campaigns.length === 0 && (
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              No campaigns found. Create a campaign first, then it will appear here.
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="edit-experiment-traffic-split">Traffic Split (%)</Label>
          <Input
            id="edit-experiment-traffic-split"
            type="number"
            min="1"
            max="100"
            value={form.trafficSplit}
            onChange={(e) => updateField("trafficSplit", Number(e.target.value))}
            disabled={isSubmitting}
            error={Boolean(errors.trafficSplit)}
            hint={errors.trafficSplit}
          />
        </div>

        <div>
          <Label htmlFor="edit-experiment-status">Status</Label>
          <Select
            key={`edit-status-${experiment.id}-${form.status}`}
            options={EXPERIMENT_STATUS_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }))}
            defaultValue={form.status}
            placeholder="Select a status"
            onChange={(value) => updateField("status", value as ExperimentStatus)}
          />
          {errors.status && <p className="mt-1.5 text-xs text-error-500">{errors.status}</p>}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button size="sm" onClick={handleSubmit} disabled={isSubmitting}>
          {isSubmitting ? "Saving…" : "Save Changes"}
        </Button>
      </div>
    </Modal>
  );
};

export default EditExperimentModal;
