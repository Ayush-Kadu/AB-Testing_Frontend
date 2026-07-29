// ============================================================================
// Pagination control for the Experiments Table (Section 3).
// The app's real tables (Packages, Segments) use MUI's TablePagination, but
// those are 0-indexed and drive MUI Table markup specifically. Section 3
// here uses plain Tailwind markup (matching ComponentCard/ui-kit styling)
// rather than MUI, so this is a small local control rather than a duplicate
// of an existing generic component.
// ============================================================================
import Button from "../ui/button/Button";

interface PaginationProps {
  page: number;
  limit: number;
  total: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ page, limit, total, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  if (total === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
      <span className="text-sm text-gray-500 dark:text-gray-400">
        Showing <strong className="text-gray-700 dark:text-gray-300">{startItem}</strong>–
        <strong className="text-gray-700 dark:text-gray-300">{endItem}</strong> of{" "}
        <strong className="text-gray-700 dark:text-gray-300">{total}</strong>
      </span>
      <div className="flex items-center gap-3">
        <Button size="sm" variant="outline" onClick={() => onPageChange(page - 1)} disabled={page <= 1}>
          Previous
        </Button>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          Page {page} of {totalPages}
        </span>
        <Button size="sm" variant="outline" onClick={() => onPageChange(page + 1)} disabled={page >= totalPages}>
          Next
        </Button>
      </div>
    </div>
  );
};

export default Pagination;
