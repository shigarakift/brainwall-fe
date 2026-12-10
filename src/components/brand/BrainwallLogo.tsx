import { Link } from 'react-router-dom'
import logoBrainwallSvg from '@/components/brand/logo-brainwall.svg'

interface BrainwallLogoProps {
  variant?: 'header' | 'sidebar' | 'footer'
  to?: string
}

export function BrainwallLogo({ variant = 'header', to = '/' }: BrainwallLogoProps) {
  const isSidebar = variant === 'sidebar'

  return (
    <Link
      to={to}
      className="inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <img
        src={logoBrainwallSvg}
        alt="Brainwall — Learn • Play • Grow"
        className={isSidebar ? 'h-[46px] w-auto shrink-0' : 'h-[50px] w-auto shrink-0'}
      />
    </Link>
  )
}
