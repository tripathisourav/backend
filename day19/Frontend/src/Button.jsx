'use client'

import { forwardRef } from 'react'
import { cn } from './lib/utils'

/**
 * Button - Reusable button component used across Specter
 * Simple MUI-styled button using className utilities
 */
const Button = forwardRef(({ className, variant = 'contained', size = 'md', children, disabled }, ref) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-md text-sm font-medium'
  const variantClasses = {
    contained: 'bg-primary text-white hover:bg-primary/90',
    outline: 'border border-gray-300 hover:bg-gray-50 text-gray-700 hover:text-gray-900',
    text: 'underline text-primary hover:text-primary/90',
  }
  const sizeClasses = {
    sm: 'py-1 px-2',
    lg: 'py-3 px-4',
  }

  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        baseClasses,
        variantClasses[variant] || variantClasses.contained,
        sizeClasses[size] || sizeClasses.md,
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      {children}
    </button>
  )
})

Button.displayName = 'Button'

export { Button }
export default Button