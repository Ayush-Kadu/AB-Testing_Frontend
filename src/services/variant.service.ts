// ============================================================================
// Variant API service.
// Reuses the app's shared axios instance (utils/apiInterceptor) — see the
// note in experiment.service.ts about response unwrapping, base path, and
// why each call goes through an `any`-typed intermediate before returning.
//
// Field-name mapping: the backend's Variant schema (Variant.model.js) stores
// the label as `variantName` (restricted to "A"/"B"/"C"/"D") and the image
// as `imageURL` — create/update payloads below translate our `name`/
// `imageUrl` fields to match. GET responses are already pre-shaped by the
// backend controller to match our `Variant` type, so no mapping is needed
// on the way back.
//
// heading/popupContent/imageUrl are optional "quick start" overrides — the
// backend clones the parent campaign automatically and only applies these
// on top when provided (see createVariant in variantControllers.js).
// ============================================================================
import apiCall from "../utils/apiInterceptor";
import type { CreateVariantPayload, UpdateVariantPayload, Variant } from "../types/abTesting.types";

export const variantService = {
  /** POST variant/create */
  async create(payload: CreateVariantPayload): Promise<Variant> {
    const response: any = await apiCall.post("variant/create", {
      experimentId: payload.experimentId,
      variantName: payload.name,
      weight: payload.weight,
      popupContent: payload.popupContent,
      heading: payload.heading,
      imageURL: payload.imageUrl,
    });
    return response?.data;
  },

  /**
   * GET variant?experimentId=:id
   * Returns all variants (with impressions/clicks/conversions/ctr/conversionRate)
   * belonging to a single experiment, for Section 4.
   */
  async listByExperiment(experimentId: string): Promise<Variant[]> {
    const response: any = await apiCall.get("variant", { params: { experimentId } });
    return response?.data ?? [];
  },

  /** PUT variant/:id */
  async update(id: string, payload: UpdateVariantPayload): Promise<Variant> {
    const response: any = await apiCall.put(`variant/${id}`, {
      variantName: payload.name,
      weight: payload.weight,
      popupContent: payload.popupContent,
      heading: payload.heading,
      imageURL: payload.imageUrl,
    });
    return response?.data;
  },

  /** PUT variant/:id/publish — toggles the linked campaign clone's live/draft state. */
  async publish(id: string, isPublished: boolean): Promise<Variant> {
    const response: any = await apiCall.put(`variant/${id}/publish`, { isPublished });
    return response?.data;
  },

  /** DELETE variant/:id */
  async remove(id: string): Promise<void> {
    await apiCall.delete(`variant/${id}`);
  },
};
