import { cn } from '@/lib/utils'

export function LuminaryCard({
  children,
  className,
  full = false,
}: {
  children: React.ReactNode
  className?: string
  full?: boolean
}) {
  return (
    <div className={cn('luminary-card', full && 'luminary-card-full', className)}>{children}</div>
  )
}

export function LuminaryCardTitle({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <h3 className={cn('luminary-card-title', className)}>{children}</h3>
}
