import React, { useCallback } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LANDING_CONFIG } from '../config/landingConfig';
import { buildKaspiUrl, trackMetaInitiateCheckout } from '../utils/tracking';

interface KaspiButtonProps {
  label: string;
  variant?: 'primary' | 'compact' | 'sticky';
  className?: string;
}

export function KaspiButton({
  label,
  variant = 'primary',
  className = '',
}: KaspiButtonProps) {
  const handleClick = useCallback((event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    trackMetaInitiateCheckout();

    const targetUrl = buildKaspiUrl();
    window.setTimeout(() => {
      window.location.href = targetUrl;
    }, LANDING_CONFIG.REDIRECT_DELAY_MS);
  }, []);

  const href = buildKaspiUrl();

  const variantClasses = {
    primary:
      'w-full min-h-[52px] px-5 py-3.5 text-[15px] sm:text-base font-semibold rounded-xl gap-2.5 shadow-[0_10px_24px_-10px_rgba(241,70,53,0.55)]',
    compact:
      'min-h-[38px] sm:min-h-[40px] px-3 sm:px-3.5 py-2 text-xs sm:text-[13px] font-semibold rounded-full gap-1.5 shadow-2xs',
    sticky:
      'min-h-[44px] px-4 sm:px-5 py-2.5 text-sm font-semibold rounded-xl gap-2 shadow-sm',
  }[variant];

  return (
    <a
      href={href}
      onClick={handleClick}
      className={`group inline-flex items-center justify-center bg-[#F14635] hover:bg-[#D93829] active:scale-[0.99] text-white tracking-[-0.01em] transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F14635] ${variantClasses} ${className}`}
    >
      <span>{label}</span>
      <ArrowUpRight
        className={`shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
          variant === 'compact' ? 'w-3.5 h-3.5' : 'w-4 h-4'
        }`}
        aria-hidden="true"
      />
    </a>
  );
}
