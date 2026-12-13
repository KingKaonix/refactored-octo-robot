import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

interface LuminaryBtnPrimaryProps {
  children: ReactNode
  className?: string
  href?: string
  onClick?: () => void
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
}

export function LuminaryBtnPrimary({
  children,
  className,
  href,
  onClick,
  type = 'button',
  disabled,
}: LuminaryBtnPrimaryProps) {
  if (href) {
    return (
      <a href={href} className={cn('luminary-btn-primary', className)} onClick={onClick}>
        {children}
      </a>
    )
  }

  return (
    <button
      className={cn('luminary-btn-primary', className)}
      onClick={onClick}
      type={type}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

interface LuminaryBtnSecondaryProps {
  children: ReactNode
  className?: string
  href?: string
  onClick?: () => void
}

export function LuminaryBtnSecondary({
  children,
  className,
  href,
  onClick,
}: LuminaryBtnSecondaryProps) {
  if (href) {
    return (
      <a href={href} className={cn('luminary-btn-secondary', className)} onClick={onClick}>
        {children}
      </a>
    )
  }

  return (
    <button className={cn('luminary-btn-secondary', className)} onClick={onClick}>
      {children}
    </button>
  )
}

interface LuminaryBtnIconProps {
  children: ReactNode
  className?: string
  onClick?: () => void
}

export function LuminaryBtnIcon({ children, className, onClick }: LuminaryBtnIconProps) {
  return (
    <button className={cn('luminary-btn-icon', className)} onClick={onClick}>
      {children}
    </button>
  )
}
