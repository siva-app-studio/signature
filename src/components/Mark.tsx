/** The app mark: one line draws the leaf, then the tick. pathLength lets CSS animate it as 0 to 1. */
export function Mark({ size, weight = 4 }: { size: number; weight?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 48 48" strokeWidth={weight} aria-hidden="true">
      <path className="mark-leaf" pathLength={1} d="M5 40V25A20 20 0 0 1 25 5H40A3 3 0 0 1 43 8V23A20 20 0 0 1 23 43H8A3 3 0 0 1 5 40Z" />
      <path className="mark-tick" pathLength={1} d="M15 25l7 7 12-14" />
    </svg>
  );
}
