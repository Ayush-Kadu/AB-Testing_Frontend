// ============================================================================
// SECTION 2 — Create Variant form.
// User first selects an Experiment, then fills in (optional) overrides.
// POST variant/create clones the experiment's parent campaign on the
// backend — this form doesn't try to replicate the full drag-and-drop
// Campaign Builder; instead, once the clone exists, we hand off to the
// real builder (/campaign/:campaignId/builder) for full design control
// (templates, onsite actions, triggers, etc.), same as any other campaign.
// ============================================================================
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ComponentCard from "../common/ComponentCard";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Select from "../form/Select";
import TextArea from "../form/input/TextArea";
import FileInput from "../form/input/FileInput";
import Button from "../ui/button/Button";
import { variantService } from "../../services/variant.service";
import { campaignService } from "../../services/campaign.service";
import { validateVariantForm, hasErrors, type FormErrors } from "../../utils/validators";
import type { CreateVariantPayload, Experiment, Variant, VariantLabel } from "../../types/abTesting.types";
import { VARIANT_LABEL_OPTIONS } from "../../types/abTesting.types";

const VARIANT_NAME_SELECT_OPTIONS = VARIANT_LABEL_OPTIONS.map((label) => ({
  value: label,
  label: `Variant ${label}`,
}));

const emptyForm = (experimentId: string): CreateVariantPayload => ({
  experimentId,
  name: "",
  weight: 50,
  heading: "",
  popupContent: "",
  imageUrl: "",
});

interface CreateVariantFormProps {
  experiments: Experiment[];
  isLoadingExperiments: boolean;
  selectedExperimentId: string;
  onExperimentChange: (experimentId: string) => void;
  onCreated: () => void;
}

const CreateVariantForm: React.FC<CreateVariantFormProps> = ({
  experiments,
  isLoadingExperiments,
  selectedExperimentId,
  onExperimentChange,
  onCreated,
}) => {
  const navigate = useNavigate();
  const [form, setForm] = useState<CreateVariantPayload>(emptyForm(selectedExperimentId));
  const [errors, setErrors] = useState<FormErrors<CreateVariantPayload>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resetToken, setResetToken] = useState(0);

  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const [parentCampaign, setParentCampaign] = useState<any>(null);
  const [isLoadingParentCampaign, setIsLoadingParentCampaign] = useState(false);

  const [lastCreatedVariant, setLastCreatedVariant] = useState<Variant | null>(null);

  const selectedExperiment = experiments.find((exp) => exp.id === selectedExperimentId) ?? null;

  // Preview the campaign this variant will be cloned from, so the user
  // knows what they're starting from before overriding anything.
  useEffect(() => {
    if (!selectedExperiment) {
      setParentCampaign(null);
      return;
    }
    let isMounted = true;
    setIsLoadingParentCampaign(true);
    campaignService
      .getById(selectedExperiment.campaignId)
      .then((data) => {
        if (isMounted) setParentCampaign(data);
      })
      .catch(() => {
        if (isMounted) setParentCampaign(null);
      })
      .finally(() => {
        if (isMounted) setIsLoadingParentCampaign(false);
      });
    return () => {
      isMounted = false;
    };
  }, [selectedExperiment?.campaignId]);

  const updateField = <K extends keyof CreateVariantPayload>(field: K, value: CreateVariantPayload[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleExperimentSelect = (experimentId: string) => {
    onExperimentChange(experimentId);
    setForm(emptyForm(experimentId));
    setErrors({});
    setLastCreatedVariant(null);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const uploadUrl = await campaignService.uploadImage(file);
      if (uploadUrl) {
        updateField("imageUrl", uploadUrl);
        toast.success("Image uploaded.");
      } else {
        toast.error("Upload succeeded but no URL was returned.");
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to upload image.");
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload: CreateVariantPayload = { ...form, experimentId: selectedExperimentId };
    const validationErrors = validateVariantForm(payload);
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setIsSubmitting(true);
    try {
      const created = await variantService.create(payload);
      toast.success("Variant created — it's ready to design.");
      setForm(emptyForm(selectedExperimentId));
      setErrors({});
      setResetToken((t) => t + 1);
      setLastCreatedVariant(created);
      onCreated();
    } catch (err: any) {
      const fieldErrors = err?.response?.data?.errors;
      if (fieldErrors) setErrors(fieldErrors);
      toast.error(err?.response?.data?.message || "Failed to create variant.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ComponentCard title="Create Variant" desc="Select an experiment — creating a variant clones its campaign so you can design and publish it independently.">
      <div className="mb-5">
        <Label htmlFor="variant-experiment">Experiment</Label>
        <Select
          options={experiments.map((exp) => ({ value: exp.id, label: exp.name }))}
          placeholder={isLoadingExperiments ? "Loading experiments…" : "Select an experiment"}
          onChange={handleExperimentSelect}
        />
        {errors.experimentId && <p className="mt-1.5 text-xs text-error-500">{errors.experimentId}</p>}
      </div>

      {!selectedExperimentId ? (
        <p className="text-center text-sm text-gray-500 dark:text-gray-400 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg py-6">
          Select an experiment above to add a variant.
        </p>
      ) : (
        <>
          {isLoadingParentCampaign ? (
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">Loading campaign preview…</p>
          ) : parentCampaign ? (
            <div className="mb-5 flex items-center gap-3 rounded-lg border border-dashed border-gray-300 dark:border-gray-700 p-3">
              {parentCampaign.imageURL && (
                <img
                  src={parentCampaign.imageURL}
                  alt=""
                  className="h-12 w-12 rounded-md object-cover flex-shrink-0"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs text-gray-500 dark:text-gray-400">Cloning from campaign</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90 truncate">
                  {parentCampaign.campaigndesignerName || selectedExperiment?.campaignName}
                </p>
              </div>
            </div>
          ) : null}

          {lastCreatedVariant && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-brand-200 bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/10 p-3">
              <p className="text-sm text-brand-700 dark:text-brand-300">
                Variant {lastCreatedVariant.name} created. Design its content and layout in the full builder.
              </p>
              {lastCreatedVariant.campaignId && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/campaign/${lastCreatedVariant.campaignId}/builder`)}
                >
                  Open in Designer
                </Button>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <Label htmlFor="variant-name">Variant Name</Label>
              <Select
                key={`variant-name-${selectedExperimentId}-${resetToken}`}
                options={VARIANT_NAME_SELECT_OPTIONS}
                placeholder="Select a variant label (A/B/C/D)"
                onChange={(value) => updateField("name", value as VariantLabel)}
              />
              {errors.name && <p className="mt-1.5 text-xs text-error-500">{errors.name}</p>}
            </div>

            <div>
              <Label htmlFor="variant-weight">Weight (%)</Label>
              <Input
                id="variant-weight"
                type="number"
                min="1"
                max="100"
                value={form.weight}
                onChange={(e) => updateField("weight", Number(e.target.value))}
                disabled={isSubmitting}
                error={Boolean(errors.weight)}
                hint={errors.weight}
              />
            </div>

            <div className="rounded-lg border border-gray-200 dark:border-gray-800 p-4">
              <p className="mb-4 text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Optional quick-start overrides — leave blank to start as an exact copy of the
                campaign above. Everything (including layout and template) stays fully editable
                afterward in the Designer.
              </p>

              <div className="mb-4">
                <Label htmlFor="variant-heading">Heading</Label>
                <Input
                  id="variant-heading"
                  type="text"
                  value={form.heading}
                  placeholder="Leave blank to keep the campaign's current heading"
                  onChange={(e) => updateField("heading", e.target.value)}
                  disabled={isSubmitting}
                  error={Boolean(errors.heading)}
                  hint={errors.heading}
                />
              </div>

              <div className="mb-4">
                <Label htmlFor="variant-popup-content">Popup Content</Label>
                <TextArea
                  placeholder="Leave blank to keep the campaign's current copy"
                  value={form.popupContent}
                  onChange={(value) => updateField("popupContent", value)}
                  disabled={isSubmitting}
                  error={Boolean(errors.popupContent)}
                  hint={errors.popupContent}
                />
              </div>

              <div>
                <Label htmlFor="variant-image">Image</Label>
                <FileInput onChange={handleImageSelect} />
                {isUploadingImage && <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">Uploading…</p>}
                {errors.imageUrl && <p className="mt-1.5 text-xs text-error-500">{errors.imageUrl}</p>}
                {form.imageUrl && (
                  <div className="mt-3 flex items-center gap-3">
                    <img src={form.imageUrl} alt="" className="h-16 w-16 rounded-md object-cover" />
                    <button
                      type="button"
                      className="text-xs text-error-500 hover:text-error-600"
                      onClick={() => updateField("imageUrl", "")}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end">
              <Button size="md" disabled={isSubmitting || isUploadingImage}>
                {isSubmitting ? "Creating…" : "Create Variant"}
              </Button>
            </div>
          </form>
        </>
      )}
    </ComponentCard>
  );
};

export default CreateVariantForm;
