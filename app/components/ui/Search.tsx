import { cn } from "@/lib/utils"
import { SearchIcon, X } from "lucide-react"

interface SearchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  onSearch: (value: string) => void
  debounceMs?: number
  loading?: boolean
  className?: string
  containerClassName?: string
  showClearButton?: boolean
  value: string
  onChange: (value: string) => void
}

export function Search({
  onSearch,
  loading = false,
  className,
  containerClassName,
  showClearButton = true,
  placeholder = 'Search...',
  value,
  onChange,
  ...props
}: SearchProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value
    onChange(newValue)
    onSearch(newValue)
  }

  const handleClear = () => {
    onChange('')
    onSearch('')
  }

  return (
    <div 
      className={cn(
        'relative group w-full max-w-md',
        containerClassName
      )}
    >
      <SearchIcon 
        className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
      />
      
      <input
        type="text"
        value={value}
        onChange={handleChange}
        className={cn(
          'w-full h-10 pl-9 pr-9',
          'rounded-lg border border-gray-200',
          'bg-white text-gray-900 placeholder:text-gray-400',
          'focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300',
          'transition duration-200',
          loading && 'pr-12',
          className
        )}
        placeholder={placeholder}
        {...props}
      />

      {showClearButton && value && (
        <button
          type="button"
          onClick={handleClear}
          className={cn(
            'absolute right-3 top-1/2 -translate-y-1/2',
            'p-0.5 rounded-full',
            'text-gray-400 hover:text-gray-600',
            'focus:outline-none focus:ring-2 focus:ring-blue-100',
            loading && 'right-10'
          )}
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {loading && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          <div className="w-4 h-4 border-2 border-gray-200 border-t-blue-500 rounded-full animate-spin" />
        </div>
      )}
    </div>
  )
}