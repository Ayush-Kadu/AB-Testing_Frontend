// ============================================================================
// Experiment API service.
// Reuses the app's shared axios instance (utils/apiInterceptor) — its
// response interceptor already unwraps response.data and attaches the
// Authorization header, so calls below resolve directly with the JSON body.
// Its baseURL already ends in "/api", so paths here must NOT start with /api.
//
// Field-name mapping: the backend's Experiment schema (experiment.model.js)
// stores the name as `experimentName`, and derives `clientId`/`websiteId`
// itself from the authenticated user + the selected campaign — so create/
// update payloads below translate our `name` field to `experimentName` and
// send only what the form actually collects. GET responses are already
// pre-shaped by the backend controller to match our `Experiment` type
// (including `campaignName` and `variantsCount`), so no mapping is needed
// on the way back.
//
// Each call is typed `any` at the axios boundary and cast to the declared
// return type — apiCall's TypeScript types still say Promise<AxiosResponse<T>>
// even though the interceptor rewrites the runtime value to just response.data,
// so a direct `return apiCall.post(...)` would fail this project's strict
// build. This matches the `const response: any = await apiCall...` pattern
// used everywhere else in the app (see CampaignTable.tsx, PackagesTable.tsx).
// ============================================================================
import apiCall from "../utils/apiInterceptor";
import type {
  AiChatHistoryItem,
  AiInsightResponse,
  CreateExperimentPayload,
  Experiment,
  ExperimentAnalytics,
  GetExperimentsParams,
  PaginatedResponse,
  UpdateExperimentPayload,
} from "../types/abTesting.types";

export const experimentService = {
  /** POST experiment/create */
  async create(payload: CreateExperimentPayload): Promise<Experiment> {
    const response: any = await apiCall.post("experiment/create", {
      campaignId: payload.campaignId,
      experimentName: payload.name,
      trafficSplit: payload.trafficSplit,
      status: payload.status,
    });
    return response?.data;
  },

  /**
   * GET experiment
   * Supports server-side pagination, search, and sorting via query params.
   * Backend responds { success, data: Experiment[], total, page, limit }.
   */
  async list(params: GetExperimentsParams): Promise<PaginatedResponse<Experiment>> {
    const response: any = await apiCall.get("experiment", { params });
    return {
      data: response?.data ?? [],
      total: response?.total ?? 0,
      page: response?.page ?? params.page,
      limit: response?.limit ?? params.limit,
    };
  },

  /** PUT experiment/:id */
  async update(id: string, payload: UpdateExperimentPayload): Promise<Experiment> {
    const response: any = await apiCall.put(`experiment/${id}`, {
      campaignId: payload.campaignId,
      experimentName: payload.name,
      trafficSplit: payload.trafficSplit,
      status: payload.status,
    });
    return response?.data;
  },

  /** DELETE experiment/:id */
  async remove(id: string): Promise<void> {
    await apiCall.delete(`experiment/${id}`);
  },

  /**
   * GET experiment/:id/analytics
   * Backs the Analytics Dashboard — per-variant metrics, trend, segment
   * breakdown, confidence/lift, and the auto-computed winner. All real,
   * computed server-side from Variant counters + the VariantEvent log.
   */
  async getAnalytics(id: string): Promise<ExperimentAnalytics> {
    const response: any = await apiCall.get(`experiment/${id}/analytics`);
    return response?.data;
  },

  /**
   * POST experiment/:id/ai-insight
   * Proxies the dashboard's AI assistant panel through the backend (which
   * grounds the model in the same real analytics numbers and holds the
   * API key) instead of calling a third-party AI API directly from the
   * browser.
   */
  async askAi(id: string, message: string, history: AiChatHistoryItem[]): Promise<AiInsightResponse> {
    const response: any = await apiCall.post(`experiment/${id}/ai-insight`, { message, history });
    return response?.data;
  },
};
