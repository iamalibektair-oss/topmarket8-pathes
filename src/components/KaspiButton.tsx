import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { LANDING_CONFIG } from '../config/landingConfig';
import { buildKaspiUrl, trackMetaLead } from '../utils/tracking';

interface KaspiButtonProps {
  label: string;
  variant?: 'primary' | 'compact' | 'sticky';
  className?: string;
}

export const KaspiButton: React.FC<KaspiButtonProps> = ({
  label,
  variant = 'primary',
  className = '',
}) => {
  const [isRedirecting, setIsRedirecting] = useState(false);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (isRedirecting) return;

    setIsRedirecting(true);
    trackMetaLead();

    const destination = buildKaspiUrl();

    window.setTimeout(() => {
      window.location.href = destination;
      // Reset flag in case user returns via browser back button
      window.setTimeout(() => setIsRedirecting(false), 600);
    }, LANDING_CONFIG.REDIRECT_DELAY_MS);
  };

  const baseStyles =
    'inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap shrink-0 cursor-pointer select-none transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F14635] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5] disabled:opacity-80';

  const variantStyles: Record<NonNullable<KaspiButtonProps['variant']>, string> = {
    primary:
      'w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-[#F14635] hover:bg-[#D93829] text-white text-[15px] shadow-[0_8px_20px_-6px_rgba(241,70,53,0.42)]',
    compact:
      'min-h-[40px] px-3.5 py-2 rounded-lg bg-[#F14635] hover:bg-[#D93829] text-white text-[13px]',
    sticky:
      'min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F14635] hover:bg-[#D93829] text-white text-[14px] shadow-sm',
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isRedirecting}
      aria-label={label}
      className={`${baseStyles} ${variantStyles[variant]} ${className}`}
    >
      <span>{label}</span>
      <ArrowUpRight className="w-4 h-4 shrink-0" aria-hidden="true" />
    </button>
  );
};
