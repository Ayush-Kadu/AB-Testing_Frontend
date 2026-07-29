// ============================================================================
// Edit Variant modal (Section 4 — "Edit" action).
// Built on the app's existing Modal (components/ui/modal).
// PUT variant/:id
//
// This only covers the variant's tracking metadata (label, weight) and a
// quick content override. Full design editing (templates, onsite actions,
// triggers, layout) happens in the real Campaign Builder — see the
// "Open in Designer" action in VariantsTable.tsx.
// ============================================================================
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Select from "../form/Select";
import TextArea from "../form/input/TextArea";
import FileInput from "../form/input/FileInput";
import { variantService } from "../../services/variant.service";
import { campaignService } from "../../services/campaign.service";
import { hasErrors, validateVariantForm, type FormErrors } from "../../utils/validators";
import type { UpdateVariantPayload, Variant, VariantLabel } from "../../types/abTesting.types";
import { VARIANT_LABEL_OPTIONS } from "../../types/abTesting.types";

const VARIANT_NAME_SELECT_OPTIONS = VARIANT_LABEL_OPTIONS.map((label) => ({
  value: label,
  label: `Variant ${label}`,
}));

interface EditVariantModalProps {
  variant: Variant | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

const EditVariantModal: React.FC<EditVariantModalProps> = ({ variant, isOpen, onClose, onUpdated }) => {
  const [form, setForm] = useState<UpdateVariantPayload>({
    name: "",
    weight: 50,
    heading: "",
    popupContent: "",
    imageUrl: "",
  });
  const [errors, setErrors] = useState<FormErrors<UpdateVariantPayload>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  useEffect(() => {
    if (!variant) return;
    setForm({
      name: variant.name,
      weight: variant.weight,
      heading: variant.heading,
      popupContent: variant.popupContent,
      imageUrl: variant.imageUrl,
    });
    setErrors({});
  }, [variant]);

  if (!variant) return null;

  const updateField = <K extends keyof UpdateVariantPayload>(field: K, value: UpdateVariantPayload[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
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

  const handleSubmit = async () => {
    const validationErrors = validateVariantForm({ ...form, experimentId: variant.experimentId });
    const { experimentId: _omit, ...rest } = validationErrors;
    setErrors(rest);
    if (hasErrors(rest)) return;

    setIsSubmitting(true);
    try {
      await variantService.update(variant.id, form);
      toast.success("Variant updated successfully.");
      onUpdated();
      onClose();
    } catch (err: any) {
      const fieldErrors = err?.response?.data?.errors;
      if (fieldErrors) setErrors(fieldErrors);
      toast.error(err?.response?.data?.message || "Failed to update variant.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[520px] p-6 lg:p-8">
      <h4 className="mb-1 text-lg font-semibold text-gray-800 dark:text-white/90">Edit Variant</h4>
      <p className="mb-5 text-xs text-gray-500 dark:text-gray-400">
        For full design changes (layout, templates, triggers), use "Open in Designer" from the
        variants table instead.
      </p>

      <div className="space-y-5">
        <div>
          <Label htmlFor="edit-variant-name">Variant Name</Label>
          <Select
            key={`edit-variant-name-${variant.id}-${form.name}`}
            options={VARIANT_NAME_SELECT_OPTIONS}
            defaultValue={form.name}
            placeholder="Select a variant label (A/B/C/D)"
            onChange={(value) => updateField("name", value as VariantLabel)}
          />
          {errors.name && <p className="mt-1.5 text-xs text-error-500">{errors.name}</p>}
        </div>

        <div>
          <Label htmlFor="edit-variant-weight">Weight (%)</Label>
          <Input
            id="edit-variant-weight"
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

        <div>
          <Label htmlFor="edit-variant-heading">Heading</Label>
          <Input
            id="edit-variant-heading"
            type="text"
            value={form.heading}
            onChange={(e) => updateField("heading", e.target.value)}
            disabled={isSubmitting}
            error={Boolean(errors.heading)}
            hint={errors.heading}
          />
        </div>

        <div>
          <Label htmlFor="edit-variant-popup-content">Popup Content</Label>
          <TextArea
            value={form.popupContent}
            onChange={(value) => updateField("popupContent", value)}
            disabled={isSubmitting}
            error={Boolean(errors.popupContent)}
            hint={errors.popupContent}
          />
        </div>

        <div>
          <Label htmlFor="edit-variant-image">Image</Label>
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

      <div className="mt-6 flex items-center justify-end gap-3">
        <Button variant="outline" size="sm" onClick={onClose} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button size="sm" onClick={handleSubmit} disabled={isSubmitting || isUploadingImage}>
          {isSubmitting ? "Saving…" : "Save Changes"}
        </Button>
      </div>
    </Modal>
  );
};

export default EditVariantModal;
