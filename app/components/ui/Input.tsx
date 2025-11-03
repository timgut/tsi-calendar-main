import { forwardRef } from 'react'
import { cn } from '@/lib/utils'
import { Loader2, X } from 'lucide-react'

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string
  error?: string
  hint?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  loading?: boolean
  clearable?: boolean
  onClear?: () => void
  size?: 'sm' | 'md' | 'lg'
  containerClassName?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({
  className,
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  loading,
  clearable,
  onClear,
  size = 'md',
  disabled,
  required,
  containerClassName,
  value,
  ...props
}, ref) => {
  const showClear = clearable && value && !disabled && !loading

  return (
    <div className={cn('w-full', containerClassName)}>
      {/* Label */}
      {label && (
        <label 
          className={cn(
            'block mb-1.5 font-medium',
            size === 'sm' ? 'text-sm' : 'text-base',
            error ? 'text-red-500' : 'text-gray-700',
            disabled && 'opacity-50'
          )}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      {/* Input wrapper */}
      <div className="relative">
        {/* Left icon */}
        {leftIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            {leftIcon}
          </div>
        )}

        {/* Input element */}
        <input
          ref={ref}
          disabled={disabled || loading}
          className={cn(
            // Base styles
            'w-full rounded-md border border-gray-200',
            'bg-white text-gray-900 placeholder:text-gray-400',
            'transition duration-200',
            'focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300',
            
            // Error styles
            error && 'border-red-300 focus:ring-red-100 focus:border-red-400',
            
            // Disabled styles
            disabled && 'opacity-50 cursor-not-allowed bg-gray-50',
            
            // Size variations
            {
              'h-8 text-sm': size === 'sm',
              'h-10 text-base': size === 'md',
              'h-12 text-lg': size === 'lg',
            },
            
            // Padding based on icons
            {
              'px-3': !leftIcon && !rightIcon,
              'pl-9 pr-3': leftIcon && !rightIcon && !showClear && !loading,
              'pl-3 pr-9': !leftIcon && (rightIcon || showClear || loading),
              'pl-9 pr-9': leftIcon && (rightIcon || showClear || loading),
            },
            
            className
          )}
          value={value}
          {...props}
        />

        {/* Right icon area */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
          {/* Clear button */}
          {showClear && (
            <button
              type="button"
              onClick={onClear}
              className="p-0.5 rounded-full text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Loading spinner */}
          {loading && (
            <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
          )}

          {/* Right icon */}
          {rightIcon && !loading && (
            <div className="text-gray-400">{rightIcon}</div>
          )}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <p className="mt-1.5 text-sm text-red-500">{error}</p>
      )}

      {/* Hint text */}
      {hint && !error && (
        <p className="mt-1.5 text-sm text-gray-500">{hint}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'