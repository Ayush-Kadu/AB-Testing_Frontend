// ============================================================================
// Campaign API service — used to populate the Campaign dropdown in Section 1.
//
// Wired to campaign/get-campaign — the same endpoint that powers the app's
// main Campaign list (see components/Campaign/CampaignTable.tsx) — so every
// campaign already created in the account shows up here, not just ones
// created going forward. That endpoint:
//   - returns { success, data: Campaign[] } where each item is keyed by
//     _id and its display name is campaigndesignerName (not name/id).
//   - is paginated (page, limit) and also expects a subscriptionStartDate
//     param, which CampaignTable.tsx derives from the logged-in user's
//     subscription (via services/authServices.tsx's Me()). We replicate
//     that same lookup here so this dropdown doesn't depend on the
//     Campaign page having been visited first.
//   - limit is set high (1000) since this is a "give me everything for a
//     dropdown" use case rather than a paginated table.
// ============================================================================
import apiCall from "../utils/apiInterceptor";
import Me from "./authServices";
import type { Campaign } from "../types/abTesting.types";

const DROPDOWN_FETCH_LIMIT = 1000;

export const campaignService = {
  async list(): Promise<Campaign[]> {
    let subscriptionStartDate = "";
    try {
      const user: any = await Me();
      subscriptionStartDate = user?.user?.subscription?.createdAt || "";
    } catch {
      // If auth/me fails here, still attempt the campaign fetch below —
      // the backend may not strictly require subscriptionStartDate.
    }

    const response: any = await apiCall.get("campaign/get-campaign", {
      params: { page: 1, limit: DROPDOWN_FETCH_LIMIT, subscriptionStartDate },
    });

    const rawList: any[] = Array.isArray(response) ? response : response?.data ?? [];

    return rawList
      .map((item) => ({
        id: String(item?._id ?? item?.id ?? ""),
        name:
          item?.campaigndesignerName ??
          item?.name ??
          item?.campaignName ??
          item?.title ??
          "Untitled Campaign",
      }))
      .filter((campaign) => campaign.id !== "");
  },

  /**
   * GET campaign/get-campaign/:id — fetches a single campaign's full detail
   * (used to preview the parent campaign's current content before creating
   * a variant clone of it). Returned as-is (`any`); this app's Campaign
   * documents are large and loosely-typed (schema has strict: false), so we
   * don't attempt to model the whole shape here.
   */
  async getById(campaignId: string): Promise<any> {
    const response: any = await apiCall.get(`campaign/get-campaign/${campaignId}`);
    return response?.data ?? null;
  },

  /**
   * POST campaign/upload-file — uploads an image (multipart/form-data) and
   * returns its hosted URL. apiCall's request interceptor already drops the
   * JSON Content-Type header for FormData bodies, so no extra config is
   * needed here.
   */
  async uploadImage(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const response: any = await apiCall.post("campaign/upload-file", formData);
    return response?.uploadUrl ?? "";
  },
};
