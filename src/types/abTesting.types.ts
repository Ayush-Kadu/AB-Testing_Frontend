// ============================================================================
// A/B Testing feature — type definitions.
// ============================================================================

/**
 * Experiment lifecycle status. Values match the backend enum
 * (Experiment.model.js). "completed" is a system/backend-driven terminal
 * state (set once a winner is declared) — it's included here for display
 * purposes only and is intentionally NOT one of the user-selectable
 * EXPERIMENT_STATUS_OPTIONS below.
 */
export type ExperimentStatus = "draft" | "running" | "paused" | "completed";

export const EXPERIMENT_STATUS_OPTIONS: { value: ExperimentStatus; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "running", label: "Running" },
  { value: "paused", label: "Paused" },
];

// ----------------------------------------------------------------------------
// Campaign (used to populate the Campaign dropdown in Section 1)
// ----------------------------------------------------------------------------
export interface Campaign {
  id: string;
  name: string;
}

// ----------------------------------------------------------------------------
// Experiment
// ----------------------------------------------------------------------------
export interface Experiment {
  id: string;
  name: string;
  campaignId: string;
  campaignName: string;
  trafficSplit: number; // 0 - 100
  status: ExperimentStatus;
  variantsCount: number;
  createdAt: string; // ISO date string
  updatedAt?: string;
}

/** Payload for POST experiment/create */
export interface CreateExperimentPayload {
  name: string;
  campaignId: string;
  trafficSplit: number;
  status: ExperimentStatus;
}

/** Payload for PUT experiment/:id */
export interface UpdateExperimentPayload {
  name: string;
  campaignId: string;
  trafficSplit: number;
  status: ExperimentStatus;
}

// ----------------------------------------------------------------------------
// Variant
// ----------------------------------------------------------------------------
/**
 * Backend restricts a variant's name to one of these 4 labels
 * (Variant.model.js: variantName enum ["A","B","C","D"]) — it is NOT
 * free text, so the create/edit forms use a select bound to this list.
 */
export type VariantLabel = "A" | "B" | "C" | "D";

export const VARIANT_LABEL_OPTIONS: VariantLabel[] = ["A", "B", "C", "D"];

export interface Variant {
  id: string;
  experimentId: string;
  /**
   * The variant's own cloned campaign — a full, independent copy of the
   * experiment's parent campaign, created automatically when the variant
   * is created. Open it in the real Campaign Builder
   * (`/campaign/:campaignId/builder`) for full drag-and-drop design
   * (templates, onsite actions, triggers, etc.). Null for legacy variants
   * created before this existed.
   */
  campaignId: string | null;
  name: VariantLabel;
  heading: string;
  popupContent: string;
  imageUrl: string;
  /** Whether the linked campaign clone is live (published) or still a draft. */
  isPublished: boolean;
  weight: number; // 0 - 100
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number; // percentage, returned by API (or derived client-side as a fallback)
  conversionRate: number; // percentage, returned by API (or derived client-side as a fallback)
  createdAt: string;
  updatedAt?: string;
}

/**
 * Payload for POST variant/create.
 * heading/popupContent/imageUrl are optional "quick start" overrides for
 * the campaign clone created behind the scenes — leave them blank and the
 * variant simply starts as an exact copy of the parent campaign, fully
 * editable afterward in the Campaign Builder.
 */
export interface CreateVariantPayload {
  experimentId: string;
  name: VariantLabel | "";
  weight: number;
  heading?: string;
  popupContent?: string;
  imageUrl?: string;
}

/** Payload for PUT variant/:id — same "optional override" semantics as create. */
export interface UpdateVariantPayload {
  name: VariantLabel | "";
  weight: number;
  heading?: string;
  popupContent?: string;
  imageUrl?: string;
}

// ----------------------------------------------------------------------------
// Table / list query params (Section 3 — search, sort, pagination)
// ----------------------------------------------------------------------------
export type ExperimentSortField =
  | "name"
  | "campaignName"
  | "trafficSplit"
  | "status"
  | "variantsCount"
  | "createdAt";

export type SortOrder = "asc" | "desc";

export interface GetExperimentsParams {
  page: number;
  limit: number;
  search?: string;
  sortBy?: ExperimentSortField;
  sortOrder?: SortOrder;
}

// ----------------------------------------------------------------------------
// Generic list response shape
// ----------------------------------------------------------------------------
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ----------------------------------------------------------------------------
// Analytics (GET experiment/:id/analytics) — powers the Analytics Dashboard.
// Every field here is computed by the backend from real Variant counters and
// the VariantEvent log; there is no mock data on either side of this type.
// ----------------------------------------------------------------------------
export interface VariantMetric {
  variantId: string;
  name: VariantLabel;
  campaignId: string | null;
  isPublished: boolean;
  weight: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  conversionRate: number;
}

export interface AnalyticsTrendPoint {
  date: string;
  label: string;
  // One key per variant label (e.g. "A", "B") holding that day's conversion
  // rate, or null if there was no traffic for that variant that day.
  [variantName: string]: string | number | null;
}

export interface AnalyticsSegment {
  label: string;
  key: string;
  controlCvr: number;
  variantCvr: number;
  lift: number;
}

export interface ExperimentAnalytics {
  experiment: {
    id: string;
    name: string;
    status: ExperimentStatus;
    trafficSplit: number;
    createdAt: string;
  };
  variants: VariantMetric[];
  controlVariantId: string | null;
  winnerVariantId: string | null;
  /**
   * The best-performing *other* variant that actually has traffic — used to
   * populate the dashboard's second card/chart line/segment breakdown.
   * Deliberately separate from winnerVariantId: before any conversions
   * exist, winnerVariantId ties back to the control by default, which
   * would otherwise hide the second variant entirely even though it has
   * real impressions.
   */
  comparisonVariantId: string | null;
  confidence: number | null;
  pValue: number | null;
  liftPct: number | null;
  srmDetected: boolean | null;
  trend: AnalyticsTrendPoint[];
  segments: AnalyticsSegment[];
}

export interface AiWidgetTable {
  type: "table";
  headers: string[];
  rows: string[][];
}

export interface AiFilterAction {
  type: "apply_filter";
  segment: string;
  label: string;
}

export interface AiInsightResponse {
  text: string;
  widget: AiWidgetTable | null;
  action: AiFilterAction | null;
}

export interface AiChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}
