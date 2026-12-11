import type { MouseEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import {
  buildKaspiUrl,
  trackHubEvent,
  trackMetaInitiateCheckout,
} from '../utils/tracking';

interface KaspiButtonProps {
  label: string;
  lang: 'ru' | 'kz';
  variant?: 'primary' | 'compact' | 'sticky';
  className?: string;
}

export function KaspiButton({
  label,
  lang,
  variant = 'primary',
  className = '',
}: KaspiButtonProps) {
  const locale = lang === 'kz' ? 'kk' : 'ru';
  const initialHref = buildKaspiUrl(locale);

  const variantClasses = {
    primary:
      'w-full min-h-[54px] px-6 py-3.5 text-[15px] sm:text-base font-semibold rounded-2xl gap-2.5 shadow-[0_14px_30px_-10px_rgba(241,70,53,0.52)]',
    compact:
      'min-h-[38px] sm:min-h-[40px] px-3 sm:px-4 py-2 text-xs sm:text-[13px] font-semibold rounded-full gap-1.5 shadow-[0_6px_16px_-6px_rgba(241,70,53,0.45)]',
    sticky:
      'min-h-[44px] px-4 sm:px-5 py-2.5 text-sm font-semibold rounded-xl gap-2 shadow-[0_8px_20px_-8px_rgba(241,70,53,0.45)]',
  }[variant];

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const freshHref = buildKaspiUrl(locale);
    event.currentTarget.href = freshHref;

    trackMetaInitiateCheckout(locale, 'patches');
    trackHubEvent('kaspi_click', {
      product: 'patches',
      lang,
      href: freshHref,
    });
  };

  return (
    <motion.a
      href={initialHref}
      target="_blank"
      rel="noopener"
      onClick={handleClick}
      whileHover={{ y: -1.5 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative overflow-hidden inline-flex items-center justify-center bg-[#F14635] hover:bg-[#D83828] text-white tracking-[-0.01em] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F14635] ${variantClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/0 via-white/15 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out"
      />
      <span className="relative z-10">{label}</span>
      <ArrowUpRight
        className={`relative z-10 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
          variant === 'compact' ? 'w-3.5 h-3.5' : 'w-4 h-4'
        }`}
        aria-hidden="true"
      />
    </motion.a>
  );
}
