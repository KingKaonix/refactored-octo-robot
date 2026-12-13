import type { ReactNode, TableHTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'

import { cn } from '@/lib/utils'

interface LuminaryTableProps extends TableHTMLAttributes<HTMLTableElement> {
  children: ReactNode
}

export function LuminaryTable({ children, className, ...props }: LuminaryTableProps) {
  return (
    <div className="luminary-table-wrapper">
      <table className={cn('luminary-table', className)} {...props}>
        {children}
      </table>
    </div>
  )
}

export function LuminaryTh({
  children,
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th className={cn('luminary-th', className)} {...props}>
      {children}
    </th>
  )
}

export function LuminaryTd({
  children,
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn('luminary-td', className)} {...props}>
      {children}
    </td>
  )
}

export function LuminaryTr({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLTableRowElement>) {
  return (
    <tr className={cn('luminary-tr', className)} {...props}>
      {children}
    </tr>
  )
}
