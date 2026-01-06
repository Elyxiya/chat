import { cn } from './cn'

export type IconName = 'reply' | 'copy' | 'recall'

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const base = 'inline-flex items-center justify-center'

  // Minimal inline icons (no extra deps)
  const svgProps = {
    className: cn('h-4 w-4', className),
    viewBox: '0 0 24 24',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
  }

  if (name === 'copy') {
    return (
      <svg {...svgProps}>
        <path
          d="M9 9h10v10H9V9Z" 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinejoin="round"
        />
        <path
          d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" 
          stroke="currentColor" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (name === 'reply') {
    return (
      <svg {...svgProps}>
        <path
          d="M10 9V5L3 12l7 7v-4h4c3.866 0 7-3.134 7-7v-1"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  // recall
  return (
    <span className={base}>
      <svg {...svgProps}>
        <path
          d="M12 5v4l3 3"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21 12a9 9 0 1 1-3.3-6.9"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}







