import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Droplets,
  Feather,
  Instagram,
  Monitor,
  Moon,
  Plane,
  ShieldCheck,
  Snowflake,
  Star,
  Store,
  Sun,
  Truck,
  Users,
} from 'lucide-react';
import { KaspiButton } from './components/KaspiButton';
import { LANDING_CONFIG } from './config/landingConfig';
import { Language, TRANSLATIONS } from './data/translations';
import { captureTrackingParams } from './utils/tracking';

const PROBLEM_ICONS = [Droplets, Moon, Feather, Sun] as const;
const SUITABLE_ICONS = [Users, Monitor, Plane, CheckCircle2] as const;
const GUARANTEE_ICONS = [Store, CreditCard, Truck, ShieldCheck] as const;

export default function App() {
  const [lang, setLang] = useState<Language>('ru');
  const [openFaqId, setOpenFaqId] = useState<string | null>('duration');
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [textureImgFailed, setTextureImgFailed] = useState(false);
  const [beforeImgFailed, setBeforeImgFailed] = useState(false);
  const [afterImgFailed, setAfterImgFailed] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(
    LANDING_CONFIG.COUNTDOWN_MINUTES * 60
  );
  const heroCtaRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[lang];
  const productName =
    lang === 'ru'
      ? LANDING_CONFIG.PRODUCT_NAME_RU
      : LANDING_CONFIG.PRODUCT_NAME_KZ;
  const installmentText =
    lang === 'ru'
      ? LANDING_CONFIG.INSTALLMENT_TEXT_RU
      : LANDING_CONFIG.INSTALLMENT_TEXT_KZ;

  // Persist incoming UTM parameters & fbclid in sessionStorage on initial mount
  useEffect(() => {
    captureTrackingParams();
  }, []);

  // 20-minute countdown timer persisted in sessionStorage
  useEffect(() => {
    const durationMs = LANDING_CONFIG.COUNTDOWN_MINUTES * 60 * 1000;
    const storageKey = 'topmarket8_offer_deadline_ms';

    const getOrCreateDeadline = (): number => {
      try {
        const raw = window.sessionStorage.getItem(storageKey);
        const parsed = raw ? Number(raw) : 0;
        if (parsed > Date.now()) {
          return parsed;
        }
        const nextDeadline = Date.now() + durationMs;
        window.sessionStorage.setItem(storageKey, String(nextDeadline));
        return nextDeadline;
      } catch {
        return Date.now() + durationMs;
      }
    };

    let deadline = getOrCreateDeadline();

    const updateTimer = () => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      if (remaining === 0) {
        deadline = Date.now() + durationMs;
        try {
          window.sessionStorage.setItem(storageKey, String(deadline));
        } catch {
          // ignore storage errors
        }
        setSecondsLeft(LANDING_CONFIG.COUNTDOWN_MINUTES * 60);
      } else {
        setSecondsLeft(remaining);
      }
    };

    updateTimer();
    const intervalId = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const minutesStr = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secondsStr = String(secondsLeft % 60).padStart(2, '0');
  const formattedTimer = `${minutesStr}:${secondsStr}`;

  // Keep <html lang="..."> synced with selected language
  useEffect(() => {
    document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';
  }, [lang]);

  // Show mobile sticky footer bar only after scrolling past the hero CTA
  useEffect(() => {
    const target = heroCtaRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const isPastHero =
          !entry.isIntersecting && entry.boundingClientRect.top < 0;
        setShowStickyBar(isPastHero);
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1F2421] flex flex-col">
      {/* 1. Sticky Minimalist Header (46px) + Slim Live Timer Strip (28px) */}
      <div className="sticky top-0 z-40">
        <header className="h-[46px] bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#EAE2D3]">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-3">
            <a
              href="#top"
              className="font-serif text-lg sm:text-xl font-semibold tracking-[0.14em] text-[#1F2421] whitespace-nowrap shrink-0"
            >
              {LANDING_CONFIG.BRAND_NAME}
            </a>

            <div className="flex items-center gap-2 shrink-0">
              <div
                role="group"
                aria-label="Language switch"
                className="inline-flex items-center p-0.5 rounded-lg bg-[#EFE9DC] border border-[#E3D8C3]"
              >
                <button
                  type="button"
                  onClick={() => setLang('ru')}
                  aria-pressed={lang === 'ru'}
                  className={`min-h-[28px] px-2 py-0.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === 'ru'
                      ? 'bg-white text-[#1F2421] shadow-xs'
                      : 'text-[#5A605C] hover:text-[#1F2421]'
                  }`}
                >
                  {t.header.langRu}
                </button>
                <button
                  type="button"
                  onClick={() => setLang('kz')}
                  aria-pressed={lang === 'kz'}
                  className={`min-h-[28px] px-2 py-0.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === 'kz'
                      ? 'bg-white text-[#1F2421] shadow-xs'
                      : 'text-[#5A605C] hover:text-[#1F2421]'
                  }`}
                >
                  {t.header.langKz}
                </button>
              </div>

              <KaspiButton
                label={t.header.ctaShort}
                variant="compact"
                className="min-h-[34px] py-1"
              />
            </div>
          </div>
        </header>

        {/* Always-visible slim 28px countdown ribbon */}
        <div className="h-[28px] bg-[#1F2421] text-[#FAF8F5] border-b border-[#323834]">
          <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-center sm:justify-between gap-2.5 text-[11px] sm:text-xs">
            <div className="flex items-center gap-1.5 text-[#EFE9DC] truncate">
              <Clock
                className="w-3.5 h-3.5 text-[#F3D78E] shrink-0"
                aria-hidden="true"
              />
              <span className="truncate">{t.hero.timerLabel}</span>
            </div>
            <div className="flex items-center gap-1 font-mono font-bold text-[#F3D78E] tabular-nums tracking-wider shrink-0">
              <span>{minutesStr}</span>
              <span>:</span>
              <span>{secondsStr}</span>
            </div>
          </div>
        </div>
      </div>

      <main id="top" className="flex-1">
        {/* 2. Hero Section */}
        <section className="pt-5 pb-10 sm:pt-10 sm:pb-14 lg:pt-12 lg:pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-stretch">
              {/* Left Column: Copy & Primary Conversion Module */}
              <div className="lg:col-span-6 flex flex-col justify-between gap-5">
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-[#8C6A28]">
                    <span>{t.hero.trustHighlight}</span>
                    <span aria-hidden="true" className="text-[#C59B4A]">
                      ·
                    </span>
                    <span className="text-[#5A605C]">{t.hero.trustCount}</span>
                  </div>

                  <h1 className="font-serif text-[1.875rem] leading-[1.16] sm:text-[2.375rem] lg:text-[2.65rem] font-semibold tracking-[-0.015em] text-[#1F2421]">
                    {t.hero.title}
                  </h1>

                  <p className="text-[15px] sm:text-base leading-[1.6] text-[#4E5450] max-w-xl">
                    {t.hero.subtitle}
                  </p>
                </div>

                {/* Mobile Product Visual (shown inline between copy and CTA on mobile for natural scan flow) */}
                <div className="lg:hidden">
                  <ProductHeroVisual
                    src={LANDING_CONFIG.PRODUCT_IMAGE_URL}
                    alt={productName}
                    failed={heroImgFailed}
                    onError={() => setHeroImgFailed(true)}
                    fallbackLabel={t.hero.imageFallbackLabel}
                    caption={t.hero.jarCaption}
                    subcaption={t.hero.jarSubcaption}
                  />
                </div>

                {/* Price & Kaspi CTA Module */}
                <div
                  ref={heroCtaRef}
                  className="bg-white border border-[#EAE2D3] rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-[0_6px_24px_-12px_rgba(31,36,33,0.08)]"
                >
                  <div className="flex items-baseline justify-between gap-4 border-b border-[#F2ECE0] pb-3">
                    <div>
                      <p className="text-xs text-[#5A605C] mb-0.5">
                        {t.hero.priceLabel}
                      </p>
                      <p className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#1F2421] tabular-nums leading-none">
                        {LANDING_CONFIG.PRICE_KZT}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-semibold text-[#A67E32]">
                        {installmentText}
                      </p>
                      <p className="text-xs text-[#5A605C] mt-0.5 tabular-nums">
                        {t.stickyBar.meta}
                      </p>
                    </div>
                  </div>

                  {/* Prominent Split Countdown Block */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#FBF6EB] border border-[#E3D3B3]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Clock
                        className="w-4 h-4 text-[#A67E32] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-xs sm:text-[13px] font-semibold text-[#1F2421] leading-snug">
                        {t.hero.timerLabel}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="flex flex-col items-center justify-center min-w-[42px] px-2 py-1 rounded-lg bg-[#1F2421] text-[#F3D78E]">
                        <span className="font-mono text-base font-bold tabular-nums leading-none">
                          {minutesStr}
                        </span>
                        <span className="text-[9px] text-[#D7D2C8] leading-tight mt-0.5">
                          {t.hero.timerMin}
                        </span>
                      </div>
                      <span className="font-mono text-base font-bold text-[#1F2421]">
                        :
                      </span>
                      <div className="flex flex-col items-center justify-center min-w-[42px] px-2 py-1 rounded-lg bg-[#1F2421] text-[#F3D78E]">
                        <span className="font-mono text-base font-bold tabular-nums leading-none">
                          {secondsStr}
                        </span>
                        <span className="text-[9px] text-[#D7D2C8] leading-tight mt-0.5">
                          {t.hero.timerSec}
                        </span>
                      </div>
                    </div>
                  </div>

                  <KaspiButton label={t.hero.ctaText} variant="primary" />

                  <p className="text-xs leading-relaxed text-[#5A605C] text-center">
                    {t.hero.deliveryNote}
                  </p>
                </div>
              </div>

              {/* Right Column: Desktop Product Visual */}
              <div className="hidden lg:flex lg:col-span-6">
                <ProductHeroVisual
                  src={LANDING_CONFIG.PRODUCT_IMAGE_URL}
                  alt={productName}
                  failed={heroImgFailed}
                  onError={() => setHeroImgFailed(true)}
                  fallbackLabel={t.hero.imageFallbackLabel}
                  caption={t.hero.jarCaption}
                  subcaption={t.hero.jarSubcaption}
                  fillHeight
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3. Problems Solved */}
        <section className="py-10 sm:py-14 bg-white border-y border-[#EAE2D3]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-7 sm:mb-9">
              <p className="text-[13px] font-semibold tracking-wide text-[#A67E32] mb-1.5">
                {t.problems.eyebrow}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F2421] leading-snug">
                {t.problems.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {t.problems.items.map((item, idx) => {
                const Icon = PROBLEM_ICONS[idx % PROBLEM_ICONS.length];
                return (
                  <article
                    key={item.id}
                    className="bg-[#FAF8F5] border border-[#EAE2D3] rounded-2xl p-5 flex flex-col gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F3EAD8] text-[#A67E32] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-[#1F2421] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5A605C]">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3.5 Before & After Results */}
        <section className="py-10 sm:py-14 bg-[#FAF8F5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-7 sm:mb-9">
              <p className="text-[13px] font-semibold tracking-wide text-[#A67E32] mb-1.5">
                {t.beforeAfter.eyebrow}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F2421] leading-snug mb-2.5">
                {t.beforeAfter.title}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#5A605C]">
                {t.beforeAfter.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-6">
              {/* Before Card */}
              <article className="bg-white border border-[#EAE2D3] rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] w-full bg-[#F3EAD8]/45 relative overflow-hidden">
                  {!beforeImgFailed ? (
                    <img
                      src={LANDING_CONFIG.BEFORE_IMAGE_URL}
                      alt={t.beforeAfter.beforeLabel}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setBeforeImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#F3EAD8] via-[#FAF8F5] to-[#E6D4B1] flex items-center justify-center p-4 text-center">
                      <span className="font-serif text-base text-[#8C6A28]">
                        {t.beforeAfter.beforeLabel}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3.5 sm:p-5 space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <h3 className="text-sm sm:text-base font-semibold text-[#1F2421]">
                      {t.beforeAfter.beforeLabel}
                    </h3>
                    <span className="text-[11px] sm:text-xs text-[#5A605C] tabular-nums">
                      {t.beforeAfter.beforeTime}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#5A605C]">
                    {t.beforeAfter.beforeNote}
                  </p>
                </div>
              </article>

              {/* After Card */}
              <article className="bg-white border border-[#D8C7A4] rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[4/3] w-full bg-[#F3EAD8]/45 relative overflow-hidden">
                  {!afterImgFailed ? (
                    <img
                      src={LANDING_CONFIG.AFTER_IMAGE_URL}
                      alt={t.beforeAfter.afterLabel}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setAfterImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#F3EAD8] via-[#FAF8F5] to-[#E6D4B1] flex items-center justify-center p-4 text-center">
                      <span className="font-serif text-base text-[#8C6A28]">
                        {t.beforeAfter.afterLabel}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-3.5 sm:p-5 space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-1">
                    <h3 className="text-sm sm:text-base font-semibold text-[#1F2421]">
                      {t.beforeAfter.afterLabel}
                    </h3>
                    <span className="text-[11px] sm:text-xs font-medium text-[#8C6A28] tabular-nums">
                      {t.beforeAfter.afterTime}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#4E5450]">
                    {t.beforeAfter.afterNote}
                  </p>
                </div>
              </article>
            </div>

            {/* 3-Metric Summary Strip */}
            <div className="mt-4 sm:mt-5 bg-white border border-[#EAE2D3] rounded-2xl px-4 sm:px-6 py-4 grid grid-cols-3 gap-3 sm:gap-6 divide-x divide-[#EFE9DC]">
              {t.beforeAfter.highlights.map((item) => (
                <div key={item.metric} className="pl-3 first:pl-0">
                  <p className="font-serif text-xl sm:text-2xl font-semibold text-[#1F2421] tabular-nums leading-tight">
                    {item.metric}
                  </p>
                  <p className="text-[11px] sm:text-xs text-[#5A605C] mt-0.5 leading-snug">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-3 text-[11px] text-[#7A7E7B]">
              {t.beforeAfter.disclaimer}
            </p>
          </div>
        </section>

        {/* 3.8 Who It's For (Unisex) */}
        <section className="py-10 sm:py-14 bg-white border-y border-[#EAE2D3]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-7 sm:mb-9">
              <p className="text-[13px] font-semibold tracking-wide text-[#A67E32] mb-1.5">
                {t.suitableFor.eyebrow}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F2421] leading-snug mb-2.5">
                {t.suitableFor.title}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#5A605C]">
                {t.suitableFor.subtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {t.suitableFor.items.map((item, idx) => {
                const Icon = SUITABLE_ICONS[idx % SUITABLE_ICONS.length];
                return (
                  <article
                    key={item.id}
                    className="bg-[#FAF8F5] border border-[#EAE2D3] rounded-2xl p-5 flex flex-col gap-3"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#F3EAD8] text-[#A67E32] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-[#1F2421] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5A605C]">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. Active Ingredients */}
        <section className="py-10 sm:py-14 bg-[#FAF8F5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-5">
                <div>
                  <p className="text-[13px] font-semibold tracking-wide text-[#A67E32] mb-1.5">
                    {t.ingredients.eyebrow}
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F2421] leading-snug mb-3">
                    {t.ingredients.title}
                  </h2>
                  <p className="text-[15px] leading-relaxed text-[#5A605C]">
                    {t.ingredients.subtitle}
                  </p>
                </div>

                <div className="rounded-2xl overflow-hidden border border-[#EAE2D3] bg-white">
                  <div className="aspect-[3/4] max-h-[420px] w-full relative overflow-hidden bg-white">
                    {!textureImgFailed ? (
                      <img
                        src={LANDING_CONFIG.TEXTURE_IMAGE_URL}
                        alt={t.ingredients.textureCaption}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setTextureImgFailed(true)}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#F3EAD8] via-[#FAF8F5] to-[#E9D7B3] flex items-center justify-center p-6 text-center">
                        <p className="font-serif text-lg text-[#8C6A28]">
                          {t.ingredients.textureCaption}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="px-4 py-3 bg-white border-t border-[#EAE2D3] text-[13px] text-[#5A605C]">
                    {t.ingredients.textureCaption}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#EAE2D3] rounded-2xl px-5 sm:px-7 py-2 divide-y divide-[#EAE2D3]">
                {t.ingredients.items.map((ing, index) => (
                  <div key={ing.id} className="py-5 first:pt-5 last:pb-5">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 mb-1.5">
                      <span className="text-xs font-semibold text-[#C59B4A] tabular-nums">
                        0{index + 1}.
                      </span>
                      <h3 className="text-base font-semibold text-[#1F2421]">
                        {ing.name}
                      </h3>
                      <span aria-hidden="true" className="text-[#C59B4A]">
                        ·
                      </span>
                      <span className="text-[13px] font-medium text-[#8C6A28]">
                        {ing.role}
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#5A605C]">
                      {ing.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. How to Use (3 Steps) */}
        <section className="py-10 sm:py-14 bg-white border-y border-[#EAE2D3]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-7 sm:mb-9">
              <p className="text-[13px] font-semibold tracking-wide text-[#A67E32] mb-1.5">
                {t.steps.eyebrow}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F2421] leading-snug">
                {t.steps.title}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {t.steps.items.map((step) => (
                <article
                  key={step.number}
                  className="bg-[#FAF8F5] border border-[#EAE2D3] rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <span className="inline-block font-serif text-2xl font-semibold text-[#C59B4A] tabular-nums">
                      {step.number}
                    </span>
                    <h3 className="text-base font-semibold text-[#1F2421] leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#5A605C]">
                      {step.description}
                    </p>
                  </div>

                  {step.tip && (
                    <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F3EAD8]/55 border border-[#E4D5B7] text-[13px] leading-snug text-[#4E4637]">
                      <Snowflake
                        className="w-4 h-4 text-[#A67E32] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{step.tip}</span>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Social Proof, Reviews & Kaspi Trust Guarantees */}
        <section className="py-10 sm:py-14 bg-[#FAF8F5]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-9">
              <div>
                <p className="text-[13px] font-semibold tracking-wide text-[#A67E32] mb-1.5">
                  {t.reviews.eyebrow}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F2421] leading-snug">
                  {t.reviews.title}
                </h2>
              </div>

              <div className="flex items-center gap-3 bg-white border border-[#EAE2D3] rounded-xl px-4 py-2.5 self-start sm:self-auto">
                <span className="font-serif text-2xl font-semibold text-[#1F2421] tabular-nums leading-none">
                  {t.reviews.ratingValue}
                </span>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-0.5 text-[#C59B4A]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="w-3.5 h-3.5 fill-current"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-xs text-[#5A605C] tabular-nums">
                    {t.reviews.ratingMeta}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
              {t.reviews.items.map((review) => (
                <article
                  key={review.id}
                  className="bg-white border border-[#EAE2D3] rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#C59B4A]">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5 fill-current"
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[#5A605C]">
                        {review.date}
                      </span>
                    </div>

                    <p className="text-sm leading-relaxed text-[#1F2421]">
                      «{review.text}»
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#F2ECE0] flex items-center justify-between gap-2 text-xs">
                    <div className="font-medium text-[#1F2421]">
                      <span>{review.author}</span>
                      <span aria-hidden="true" className="mx-1.5 text-[#C59B4A]">
                        ·
                      </span>
                      <span className="text-[#5A605C]">{review.city}</span>
                    </div>
                    <span className="text-[#8C6A28] font-medium">
                      {t.reviews.verifiedLabel}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            {/* Kaspi Purchase Trust & Guarantees */}
            <div className="mt-8 sm:mt-10 pt-8 sm:pt-10 border-t border-[#E6DCCB]">
              <div className="max-w-2xl mb-5 sm:mb-6">
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1F2421] leading-snug mb-1.5">
                  {t.reviews.guaranteesTitle}
                </h3>
                <p className="text-sm leading-relaxed text-[#5A605C]">
                  {t.reviews.guaranteesSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
                {t.reviews.guarantees.map((guarantee, idx) => {
                  const Icon = GUARANTEE_ICONS[idx % GUARANTEE_ICONS.length];
                  return (
                    <article
                      key={guarantee.id}
                      className="bg-white border border-[#EAE2D3] rounded-2xl p-4 sm:p-5 flex flex-col gap-2.5"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#F3EAD8] text-[#A67E32] flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <h4 className="text-[15px] font-semibold text-[#1F2421] leading-snug">
                        {guarantee.title}
                      </h4>
                      <p className="text-[13px] leading-relaxed text-[#5A605C]">
                        {guarantee.description}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQ Accordion */}
        <section className="py-10 sm:py-14 bg-white border-y border-[#EAE2D3]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="mb-7 sm:mb-8">
              <p className="text-[13px] font-semibold tracking-wide text-[#A67E32] mb-1.5">
                {t.faq.eyebrow}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1F2421] leading-snug">
                {t.faq.title}
              </h2>
            </div>

            <div className="divide-y divide-[#EAE2D3] border-y border-[#EAE2D3]">
              {t.faq.items.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id}>
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.id)}
                      aria-expanded={isOpen}
                      className="w-full min-h-[56px] py-4 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C59B4A] rounded-sm"
                    >
                      <span className="text-[15px] sm:text-base font-semibold text-[#1F2421] leading-snug">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#8C6A28] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-4 pr-6 text-sm leading-relaxed text-[#5A605C]">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 8. Final Order Card CTA */}
        <section className="py-10 sm:py-14 bg-[#FAF8F5]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="bg-white border border-[#EAE2D3] rounded-3xl overflow-hidden shadow-[0_12px_32px_-16px_rgba(31,36,33,0.12)]">
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-5 aspect-[3/4] max-h-[380px] md:max-h-none md:aspect-auto bg-white relative overflow-hidden flex items-center justify-center">
                  {!heroImgFailed ? (
                    <img
                      src={LANDING_CONFIG.FINAL_CARD_IMAGE_URL}
                      alt={productName}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-contain md:object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-[#F3EAD8] via-[#FAF8F5] to-[#E6D4B1] flex items-center justify-center p-6 text-center">
                      <span className="font-serif text-lg text-[#8C6A28]">
                        {t.hero.imageFallbackLabel}
                      </span>
                    </div>
                  )}
                </div>

                <div className="md:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-5">
                  <div className="space-y-2.5">
                    <p className="text-[13px] font-semibold tracking-wide text-[#A67E32]">
                      {t.finalCta.eyebrow}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-[1.75rem] font-semibold text-[#1F2421] leading-snug">
                      {t.finalCta.title}
                    </h2>
                    <p className="text-sm font-medium text-[#1F2421]">
                      {t.finalCta.productName}
                    </p>
                    <p className="text-xs text-[#5A605C]">
                      {t.finalCta.packageNote}
                    </p>
                  </div>

                  <div className="space-y-3 pt-2 border-t border-[#F2ECE0]">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[28px] font-bold text-[#1F2421] tabular-nums leading-none">
                        {LANDING_CONFIG.PRICE_KZT}
                      </span>
                      <span className="text-[13px] font-semibold text-[#A67E32]">
                        {t.finalCta.kaspiBadge}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white border border-[#E3D3B3]">
                      <div className="flex items-center gap-2 min-w-0">
                        <Clock
                          className="w-4 h-4 text-[#A67E32] shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-xs sm:text-[13px] font-semibold text-[#1F2421] leading-snug">
                          {t.hero.timerLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <div className="flex flex-col items-center justify-center min-w-[40px] px-2 py-1 rounded-lg bg-[#1F2421] text-[#F3D78E]">
                          <span className="font-mono text-sm font-bold tabular-nums leading-none">
                            {minutesStr}
                          </span>
                          <span className="text-[9px] text-[#D7D2C8] leading-tight mt-0.5">
                            {t.hero.timerMin}
                          </span>
                        </div>
                        <span className="font-mono text-sm font-bold text-[#1F2421]">
                          :
                        </span>
                        <div className="flex flex-col items-center justify-center min-w-[40px] px-2 py-1 rounded-lg bg-[#1F2421] text-[#F3D78E]">
                          <span className="font-mono text-sm font-bold tabular-nums leading-none">
                            {secondsStr}
                          </span>
                          <span className="text-[9px] text-[#D7D2C8] leading-tight mt-0.5">
                            {t.hero.timerSec}
                          </span>
                        </div>
                      </div>
                    </div>

                    <KaspiButton label={t.finalCta.ctaText} variant="primary" />

                    <div className="flex items-center justify-center gap-1.5 text-xs text-[#5A605C]">
                      <ShieldCheck
                        className="w-4 h-4 text-[#A67E32] shrink-0"
                        aria-hidden="true"
                      />
                      <span>{t.finalCta.guaranteeNote}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with bottom clearance for mobile sticky bar */}
      <footer className="border-t border-[#EAE2D3] bg-[#FAF8F5] pt-6 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5A605C]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span className="font-semibold text-[#1F2421]">{t.footer.copyright}</span>
            <span aria-hidden="true">·</span>
            <span>{t.footer.note}</span>
          </div>

          <a
            href={LANDING_CONFIG.INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-lg text-[#1F2421] hover:text-[#A67E32] hover:bg-[#F3EAD8]/50 font-medium transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            <Instagram className="w-4 h-4 text-[#A67E32] shrink-0" aria-hidden="true" />
            <span>{t.footer.instagramLabel}</span>
          </a>
        </div>
      </footer>

      {/* Mobile Sticky Bottom CTA Bar (compact ~52px, appears below Hero CTA) */}
      <div
        aria-hidden={!showStickyBar}
        className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE2D3] px-3.5 py-2 shadow-[0_-8px_24px_-12px_rgba(31,36,33,0.16)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          showStickyBar
            ? 'translate-y-0 opacity-100'
            : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-2.5 max-w-md mx-auto">
          <div className="min-w-0 flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className="text-[17px] font-bold text-[#1F2421] tabular-nums leading-none">
                {LANDING_CONFIG.PRICE_KZT}
              </span>
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#1F2421] text-[#F3D78E] font-mono text-[11px] font-bold tabular-nums leading-none">
                <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{formattedTimer}</span>
              </span>
            </div>
            <p className="text-[11px] text-[#5A605C] truncate">
              {t.stickyBar.meta}
            </p>
          </div>

          <KaspiButton label={t.stickyBar.ctaText} variant="sticky" />
        </div>
      </div>

      {/* Desktop Floating Corner Dock (unobtrusive, always nearby below Hero) */}
      <div
        aria-hidden={!showStickyBar}
        className={`hidden md:flex fixed bottom-5 right-5 z-40 items-center gap-3.5 bg-white/95 backdrop-blur-md border border-[#E2D6BE] rounded-2xl px-4 py-2.5 shadow-[0_12px_28px_-10px_rgba(31,36,33,0.18)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          showStickyBar
            ? 'translate-y-0 opacity-100'
            : 'translate-y-4 opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#1F2421] text-[#F3D78E] font-mono text-sm font-bold tabular-nums">
            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{formattedTimer}</span>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-bold text-[#1F2421] tabular-nums">
              {LANDING_CONFIG.PRICE_KZT}
            </p>
            <p className="text-[11px] text-[#5A605C]">{t.stickyBar.meta}</p>
          </div>
        </div>

        <KaspiButton label={t.stickyBar.ctaText} variant="sticky" />
      </div>
    </div>
  );
}

interface ProductHeroVisualProps {
  src: string;
  alt: string;
  failed: boolean;
  onError: () => void;
  fallbackLabel: string;
  caption: string;
  subcaption: string;
  fillHeight?: boolean;
}

function ProductHeroVisual({
  src,
  alt,
  failed,
  onError,
  fallbackLabel,
  caption,
  subcaption,
  fillHeight = false,
}: ProductHeroVisualProps) {
  return (
    <div
      className={`w-full rounded-2xl overflow-hidden border border-[#EAE2D3] bg-white flex flex-col ${
        fillHeight ? 'h-full' : ''
      }`}
    >
      <div
        className={`relative w-full overflow-hidden bg-white ${
          fillHeight ? 'flex-1 min-h-[360px] max-h-[540px]' : 'aspect-[3/4] max-h-[430px]'
        }`}
      >
        {!failed ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={onError}
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#F3EAD8] via-[#FAF8F5] to-[#E6D4B1] flex flex-col items-center justify-center p-8 text-center">
            <span className="font-serif text-xl font-semibold text-[#8C6A28]">
              {fallbackLabel}
            </span>
          </div>
        )}
      </div>

      <div className="px-4 py-3 bg-white border-t border-[#EAE2D3] flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span className="font-semibold text-[#1F2421]">{caption}</span>
        <span className="text-[#5A605C]">{subcaption}</span>
      </div>
    </div>
  );
}
