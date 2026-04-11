import { cn } from '@/lib/utils'

type DataTableProps = React.HTMLAttributes<HTMLDivElement>

/**
 * A reusable wrapper component for data tables that provides:
 * - Horizontal scroll on mobile to prevent page overflow
 * - Border and rounded corners
 * - Proper containment for table content
 *
 * Usage:
 * ```tsx
 * <DataTable>
 *   <Table>
 *     {/* table content *\/}
 *   </Table>
 * </DataTable>
 * ```
 */
export function DataTable({ className, children, ...props }: DataTableProps) {
  return (
    <div
      className={cn('overflow-x-auto rounded-md border', className)}
      {...props}
    >
      {children}
    </div>
  )
}
