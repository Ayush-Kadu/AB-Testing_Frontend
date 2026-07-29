// ============================================================================
// Form validation helpers for the A/B Testing feature.
// ============================================================================
import type { CreateExperimentPayload, CreateVariantPayload } from "../types/abTesting.types";
import { VARIANT_LABEL_OPTIONS } from "../types/abTesting.types";

export type FormErrors<T> = Partial<Record<keyof T, string>>;

const URL_REGEX = /^(https?:\/\/)[^\s/$.?#].[^\s]*$/i;

export function validateExperimentForm(
  values: CreateExperimentPayload
): FormErrors<CreateExperimentPayload> {
  const errors: FormErrors<CreateExperimentPayload> = {};

  if (!values.name.trim()) {
    errors.name = "Experiment name is required.";
  } else if (values.name.trim().length < 3) {
    errors.name = "Experiment name must be at least 3 characters.";
  }

  if (!values.campaignId) {
    errors.campaignId = "Please select a campaign.";
  }

  if (values.trafficSplit === null || values.trafficSplit === undefined || Number.isNaN(values.trafficSplit)) {
    errors.trafficSplit = "Traffic split is required.";
  } else if (values.trafficSplit < 1 || values.trafficSplit > 100) {
    errors.trafficSplit = "Traffic split must be between 1 and 100.";
  }

  if (!values.status) {
    errors.status = "Please select a status.";
  }

  return errors;
}

export function validateVariantForm(
  values: CreateVariantPayload
): FormErrors<CreateVariantPayload> {
  const errors: FormErrors<CreateVariantPayload> = {};

  if (!values.experimentId) {
    errors.experimentId = "Please select an experiment first.";
  }

  if (!values.name) {
    errors.name = "Variant name is required.";
  } else if (!VARIANT_LABEL_OPTIONS.includes(values.name)) {
    errors.name = `Variant name must be one of: ${VARIANT_LABEL_OPTIONS.join(", ")}.`;
  }

  // heading/popupContent/imageUrl are optional "quick start" overrides —
  // leaving them blank just means the variant starts as an exact copy of
  // the parent campaign. Only validate them if the user actually typed
  // something.
  if (values.popupContent && values.popupContent.trim().length > 500) {
    errors.popupContent = "Popup content must be 500 characters or fewer.";
  }

  if (values.imageUrl && values.imageUrl.trim() && !URL_REGEX.test(values.imageUrl.trim())) {
    errors.imageUrl = "Enter a valid URL starting with http:// or https://";
  }

  if (values.weight === null || values.weight === undefined || Number.isNaN(values.weight)) {
    errors.weight = "Weight is required.";
  } else if (values.weight < 1 || values.weight > 100) {
    errors.weight = "Weight must be between 1 and 100.";
  }

  return errors;
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some((v) => Boolean(v));
}
