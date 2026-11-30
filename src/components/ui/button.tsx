import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-btn font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 min-h-[44px] px-4 py-2.5 text-[15px]',
  {
    variants: {
      variant: {
        primary: 'bg-app-primary text-white hover:bg-app-primary-hover',
        secondary: 'bg-white text-app-ink border border-app-border hover:bg-app-sand/60',
        ghost: 'text-app-muted hover:text-app-ink hover:bg-app-sand/60',
      },
    },
    defaultVariants: {
      variant: 'primary',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant }), className)}
      {...props}
    />
  )
)
Button.displayName = 'Button'
