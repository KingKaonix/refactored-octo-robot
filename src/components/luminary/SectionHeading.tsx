import type { ElementType } from 'react'

import { cn } from '@/lib/utils'

export function LuminarySectionTag({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <span className={cn('luminary-section-tag', className)}>{children}</span>
}

export function LuminarySectionTitle({
  children,
  className,
  as: Component = 'h2',
  id,
}: {
  children: React.ReactNode
  className?: string
  as?: ElementType
  id?: string
}) {
  return (
    <Component id={id} className={cn('luminary-section-title', className)}>
      {children}
    </Component>
  )
}

export function LuminarySectionBody({
  children,
  className,
  center,
}: {
  children: React.ReactNode
  className?: string
  center?: boolean
}) {
  return (
    <p className={cn('luminary-section-body', center && 'luminary-section-center', className)}>
      {children}
    </p>
  )
}

export function LuminarySectionCenter({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={cn('luminary-section-center', className)}>{children}</div>
}
