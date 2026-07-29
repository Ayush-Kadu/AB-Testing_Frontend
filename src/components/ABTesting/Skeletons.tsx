// ============================================================================
// Loading skeleton placeholders for the experiments/variants tables.
// ============================================================================
export const TableSkeleton: React.FC<{ rows?: number; columns?: number }> = ({ rows = 5, columns = 6 }) => (
  <div className="animate-pulse space-y-3">
    {Array.from({ length: rows }).map((_, rowIdx) => (
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} key={rowIdx}>
        {Array.from({ length: columns }).map((__, colIdx) => (
          <span className="h-3.5 rounded bg-gray-200 dark:bg-gray-700" key={colIdx} />
        ))}
      </div>
    ))}
  </div>
);
