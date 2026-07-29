// ============================================================================
// Thin wrapper around the app's existing Badge component — maps an
// ExperimentStatus onto Badge's color prop instead of duplicating Badge.
// ============================================================================
import Badge from "../ui/badge/Badge";
import type { ExperimentStatus } from "../../types/abTesting.types";

const LABELS: Record<ExperimentStatus, string> = {
  draft: "Draft",
  running: "Running",
  paused: "Paused",
  completed: "Completed",
};

const COLORS: Record<ExperimentStatus, "light" | "success" | "warning" | "primary"> = {
  draft: "light",
  running: "success",
  paused: "warning",
  completed: "primary",
};

const StatusBadge: React.FC<{ status: ExperimentStatus }> = ({ status }) => (
  <Badge color={COLORS[status]} size="sm">
    {LABELS[status]}
  </Badge>
);

export default StatusBadge;
