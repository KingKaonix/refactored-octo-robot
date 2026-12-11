import type { VariantProps } from 'class-variance-authority'

import { SiteLink, type SiteLinkProps } from '@/components/site-link'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type ButtonLinkProps = Omit<SiteLinkProps, 'className'> &
  VariantProps<typeof buttonVariants> & {
    className?: string
  }

export function ButtonLink({ variant, size, className, ...props }: ButtonLinkProps) {
  return (
    <SiteLink
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
