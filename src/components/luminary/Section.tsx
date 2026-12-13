import { cn } from '@/lib/utils'

export interface LuminarySectionProps {
  children: React.ReactNode
  className?: string
  id?: string
  'aria-labelledby'?: string
}

export function LuminarySection({
  children,
  className,
  id,
  'aria-labelledby': ariaLabelledby,
}: LuminarySectionProps) {
  return (
    <section id={id} aria-labelledby={ariaLabelledby} className={cn('luminary-section', className)}>
      <div className="luminary-container">{children}</div>
    </section>
  )
}
