import { cn } from '@/lib/utils'

interface LoaderProps {
  text?: string
  className?: string
}

export function Loader({ text, className }: LoaderProps) {
  return (
    <div className={cn(
      'flex flex-col items-center justify-center gap-4',
      className
    )}>
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      {text && (
        <p className="text-sm text-gray-500 font-medium">
          {text}
        </p>
      )}
    </div>
  )
}
