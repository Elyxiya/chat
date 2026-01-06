import { cn } from './cn'

type AvatarSize = 'sm' | 'md' | 'lg'

export type AvatarProps = {
  src?: string
  name: string
  size?: AvatarSize
  className?: string
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
}

function getInitials(name: string) {
  const trimmed = name.trim()
  if (!trimmed) return '?' 
  const parts = trimmed.split(/\s+/)
  const initials = parts.map((p) => p[0]).join('')
  return initials.toUpperCase().slice(0, 2)
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-center overflow-hidden rounded-full bg-gray-200 font-semibold text-gray-700 select-none',
        sizeClasses[size],
        className,
      )}
      title={name}
    >
      {src ? (
        <img src={src} alt={name} className="h-full w-full object-cover" />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  )
}
