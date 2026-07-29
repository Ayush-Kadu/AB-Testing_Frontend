// ============================================================================
// SECTION 1 — Create Experiment form.
// POST experiment/create
// ============================================================================
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import ComponentCard from "../common/ComponentCard";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Select from "../form/Select";
import Button from "../ui/button/Button";
import { experimentService } from "../../services/experiment.service";
import { campaignService } from "../../services/campaign.service";
import { validateExperimentForm, hasErrors, type FormErrors } from "../../utils/validators";
import type { Campaign, CreateExperimentPayload, ExperimentStatus } from "../../types/abTesting.types";
import { EXPERIMENT_STATUS_OPTIONS } from "../../types/abTesting.types";

const EMPTY_FORM: CreateExperimentPayload = {
  name: "",
  campaignId: "",
  trafficSplit: 50,
  status: "draft",
};

const STATUS_OPTIONS = EXPERIMENT_STATUS_OPTIONS.map((opt) => ({ value: opt.value, label: opt.label }));

interface CreateExperimentFormProps {
  onCreated: () => void;
}

const CreateExperimentForm: React.FC<CreateExperimentFormProps> = ({ onCreated }) => {
  const [form, setForm] = useState<CreateExperimentPayload>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors<CreateExperimentPayload>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetToken, setResetToken] = useState(0);

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(false);
  const [campaignsError, setCampaignsError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    setIsLoadingCampaigns(true);
    setCampaignsError(null);
    campaignService
      .list()
      .then((data) => {
        if (isMounted) setCampaigns(data || []);
      })
      .catch((err: any) => {
        if (!isMounted) return;
        const message = err?.response?.data?.message || "Failed to load campaigns.";
        setCampaignsError(message);
        toast.error(message);
      })
      .finally(() => {
        if (isMounted) setIsLoadingCampaigns(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const updateField = <K extends keyof CreateExperimentPayload>(field: K, value: CreateExperimentPayload[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationErrors = validateExperimentForm(form);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setIsSubmitting(true);
    try {
      await experimentService.create(form);
      toast.success("Experiment created successfully.");
      setForm(EMPTY_FORM);
      setErrors({});
      setResetToken((t) => t + 1); // remounts the Select controls so they clear too
      onCreated();
    } catch (err: any) {
      const fieldErrors = err?.response?.data?.errors;
      if (fieldErrors) setErrors(fieldErrors);
      toast.error(err?.response?.data?.message || "Failed to create experiment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ComponentCard title="Create Experiment" desc="Set up a new A/B test tied to a campaign.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <div>
          <Label htmlFor="experiment-name">Experiment Name</Label>
          <Input
            id="experiment-name"
            type="text"
            value={form.name}
            placeholder="e.g. Homepage Hero CTA Test"
            onChange={(e) => updateField("name", e.target.value)}
            disabled={isSubmitting}
            error={Boolean(errors.name)}
            hint={errors.name}
          />
        </div>

        <div>
          <Label htmlFor="experiment-campaign">Campaign</Label>
          <Select
            key={`campaign-${resetToken}-${campaigns.length}`}
            options={campaigns.map((c) => ({ value: c.id, label: c.name }))}
            placeholder={isLoadingCampaigns ? "Loading campaigns…" : "Select a campaign"}
            onChange={(value) => updateField("campaignId", value)}
          />
          {errors.campaignId && <p className="mt-1.5 text-xs text-error-500">{errors.campaignId}</p>}
          {campaignsError && (
            <p className="mt-1.5 text-xs text-error-500">{campaignsError}</p>
          )}
          {!isLoadingCampaigns && !campaignsError && campaigns.length === 0 && (
            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
              No campaigns found. Create a campaign first, then it will appear here.
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="experiment-traffic-split">Traffic Split (%)</Label>
          <Input
            id="experiment-traffic-split"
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
          <Label htmlFor="experiment-status">Status</Label>
          <Select
            key={`status-${resetToken}`}
            options={STATUS_OPTIONS}
            placeholder="Select a status"
            defaultValue="draft"
            onChange={(value) => updateField("status", value as ExperimentStatus)}
          />
          {errors.status && <p className="mt-1.5 text-xs text-error-500">{errors.status}</p>}
        </div>

        <div className="flex justify-end">
          <Button size="md" disabled={isSubmitting}>
            {isSubmitting ? "Creating…" : "Create Experiment"}
          </Button>
        </div>
      </form>
    </ComponentCard>
  );
};

export default CreateExperimentForm;
