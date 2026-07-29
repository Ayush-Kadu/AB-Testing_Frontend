// ============================================================================
// Delete/confirm dialog, built on the app's existing Modal + Button
// (components/ui/modal, components/ui/button) instead of a new modal
// implementation. Reused for both "Delete Experiment" and "Delete Variant".
// ============================================================================
import { Modal } from "../ui/modal";
import Button from "../ui/button/Button";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  isOpen,
  title,
  message,
  confirmLabel = "Delete",
  isSubmitting = false,
  onConfirm,
  onCancel,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onCancel} className="max-w-[420px] p-6">
      <h4 className="mb-3 text-lg font-semibold text-gray-800 dark:text-white/90">{title}</h4>
      <div className="mb-6 text-sm text-gray-600 dark:text-gray-400">{message}</div>
      <div className="flex items-center justify-end gap-3">
        <Button variant="outline" size="sm" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button
          size="sm"
          onClick={onConfirm}
          disabled={isSubmitting}
          className="!bg-error-500 hover:!bg-error-600"
        >
          {isSubmitting ? "Deleting…" : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmDialog;
