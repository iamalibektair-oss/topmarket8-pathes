import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Droplets,
  Feather,
  Globe,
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
const LANG_STORAGE_KEY = 'topmarket8_lang';

function parseLanguageParam(raw: string | null): Language | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'kz' || normalized === 'kk') return 'kz';
  if (normalized === 'ru') return 'ru';
  return null;
}

function renderSellerHint(text: string, brandName: string) {
  const idx = text.indexOf(brandName);
  if (idx === -1) {
    return text;
  }

  return (
    <>
      {text.slice(0, idx)}
      <span className="font-semibold text-[#1F2421]">{brandName}</span>
      {text.slice(idx + brandName.length)}
    </>
  );
}

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') {
    return 'ru';
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = parseLanguageParam(params.get('lang'));
    if (urlLang) {
      window.localStorage.setItem(LANG_STORAGE_KEY, urlLang);
      return urlLang;
    }

    const storedLang = parseLanguageParam(
      window.localStorage.getItem(LANG_STORAGE_KEY)
    );
    if (storedLang) {
      return storedLang;
    }
  } catch {
    // Ignore storage/URL errors in restricted webviews
  }

  return 'ru';
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [openFaqId, setOpenFaqId] = useState<string | null>('duration');
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [textureImgFailed, setTextureImgFailed] = useState(false);
  const [beforeImgFailed, setBeforeImgFailed] = useState(false);
  const [afterImgFailed, setAfterImgFailed] = useState(false);
  const heroCtaRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[lang];
  const productName =
    lang === 'ru'
      ? LANDING_CONFIG.PRODUCT_NAME_RU
      : LANDING_CONFIG.PRODUCT_NAME_KZ;

  // Persist incoming UTM parameters & fbclid in sessionStorage on initial mount
  useEffect(() => {
    captureTrackingParams();
  }, []);

  // Sync <html lang="...">, localStorage, and ?lang= URL param
  useEffect(() => {
    document.documentElement.lang = lang === 'kz' ? 'kk' : 'ru';
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  // Listen to browser back/forward navigation for ?lang= changes
  useEffect(() => {
    const handlePopState = () => {
      const next = parseLanguageParam(
        new URLSearchParams(window.location.search).get('lang')
      );
      if (next) {
        setLang(next);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleLanguageChange = (nextLang: Language) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      const url = new URL(window.location.href);
      url.searchParams.set('lang', nextLang);
      window.history.replaceState(null, '', url.toString());
    } catch {
      // Ignore URL/history errors in restricted webviews
    }
  };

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
      {/* 1. Sticky Minimalist Header with Prominent Language Switch Capsule */}
      <header className="sticky top-0 z-40 h-[58px] bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#EAE2D3]">
        <div className="max-w-6xl mx-auto h-full px-3.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
          <a
            href="#top"
            className="font-serif text-[17px] sm:text-xl font-semibold tracking-[0.1em] text-[#1F2421] whitespace-nowrap shrink-0"
          >
            {LANDING_CONFIG.BRAND_NAME}
          </a>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <div
              role="group"
              aria-label={t.header.langSwitchAria}
              className="inline-flex items-center gap-1 p-1 rounded-full bg-[#EFE7D6] border border-[#D4C29E] shadow-2xs"
            >
              <Globe
                className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#8C6A28] ml-1.5 mr-0.5 shrink-0"
                aria-hidden="true"
              />
              <button
                type="button"
                onClick={() => handleLanguageChange('kz')}
                aria-pressed={lang === 'kz'}
                className={`min-h-[36px] px-2.5 sm:px-3 py-1 text-xs font-bold tracking-wide rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F2421] ${
                  lang === 'kz'
                    ? 'bg-[#1F2421] text-[#FAF8F5] shadow-xs'
                    : 'text-[#4E5450] hover:text-[#1F2421] hover:bg-white/60'
                }`}
              >
                {t.header.langKz}
              </button>
              <button
                type="button"
                onClick={() => handleLanguageChange('ru')}
                aria-pressed={lang === 'ru'}
                className={`min-h-[36px] px-2.5 sm:px-3 py-1 text-xs font-bold tracking-wide rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1F2421] ${
                  lang === 'ru'
                    ? 'bg-[#1F2421] text-[#FAF8F5] shadow-xs'
                    : 'text-[#4E5450] hover:text-[#1F2421] hover:bg-white/60'
                }`}
              >
                {t.header.langRu}
              </button>
            </div>

            <KaspiButton label={t.header.ctaShort} variant="compact" />
          </div>
        </div>
      </header>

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
                  <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#F2ECE0] pb-3">
                    <div>
                      <p className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#1F2421] tabular-nums leading-none">
                        {LANDING_CONFIG.PRICE_KZT}
                      </p>
                      <p className="text-xs font-medium text-[#A67E32] mt-1.5">
                        {t.hero.priceLabel}
                      </p>
                    </div>
                    <p className="text-xs text-[#5A605C] sm:text-right">
                      {t.hero.orderMeta}
                    </p>
                  </div>

                  <KaspiButton label={t.hero.ctaText} variant="primary" />

                  <div className="space-y-1.5 pt-0.5 text-center">
                    <p className="text-[12.5px] leading-relaxed text-[#4E5450]">
                      {renderSellerHint(t.hero.sellerHint, LANDING_CONFIG.BRAND_NAME)}
                    </p>
                    <p className="text-xs leading-relaxed text-[#6B716D]">
                      {t.hero.deliveryNote}
                    </p>
                  </div>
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

                  <div className="space-y-3.5 pt-3 border-t border-[#EAE2D3]">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <span className="text-[28px] font-bold text-[#1F2421] tabular-nums leading-none">
                        {LANDING_CONFIG.PRICE_KZT}
                      </span>
                      <span className="text-[13px] font-semibold text-[#A67E32]">
                        {t.finalCta.priceMeta}
                      </span>
                    </div>

                    <KaspiButton label={t.finalCta.ctaText} variant="primary" />

                    <div className="space-y-2 pt-0.5 text-center">
                      <p className="text-[12.5px] leading-relaxed text-[#4E5450]">
                        {renderSellerHint(t.finalCta.sellerHint, LANDING_CONFIG.BRAND_NAME)}
                      </p>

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
          </div>
        </section>
      </main>

      {/* Footer with bottom clearance for mobile sticky bar */}
      <footer className="border-t border-[#EAE2D3] bg-[#FAF8F5] pt-7 pb-24 md:pb-9">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5A605C]">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
            <span className="font-semibold text-[#1F2421]">{t.footer.copyright}</span>
            <span aria-hidden="true">·</span>
            <span>{t.footer.note}</span>
          </div>

          <a
            href={LANDING_CONFIG.INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.footer.instagramPrompt} ${t.footer.instagramHandle}`}
            className="inline-flex items-center gap-2.5 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#D8C7A4] hover:border-[#A67E32] hover:bg-[#FBF6EB] text-[#1F2421] shadow-2xs transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A67E32]"
          >
            <Instagram className="w-4 h-4 text-[#A67E32] shrink-0" aria-hidden="true" />
            <span className="text-[#5A605C] font-normal">{t.footer.instagramPrompt}:</span>
            <span className="font-semibold text-[#1F2421]">{t.footer.instagramHandle}</span>
          </a>
        </div>
      </footer>

      {/* Mobile Sticky Bottom CTA Bar (compact ~60px, appears below Hero CTA) */}
      <div
        aria-hidden={!showStickyBar}
        className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EAE2D3] px-3.5 py-2 shadow-[0_-8px_24px_-12px_rgba(31,36,33,0.16)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          showStickyBar
            ? 'translate-y-0 opacity-100'
            : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
          <div className="min-w-0">
            <p className="text-[18px] font-bold text-[#1F2421] tabular-nums leading-tight">
              {LANDING_CONFIG.PRICE_KZT}
            </p>
            <p className="text-xs text-[#5A605C] truncate">
              {t.stickyBar.meta}
            </p>
          </div>

          <KaspiButton label={t.stickyBar.ctaText} variant="sticky" />
        </div>
      </div>

      {/* Desktop Floating Corner Dock (unobtrusive, always nearby below Hero) */}
      <div
        aria-hidden={!showStickyBar}
        className={`hidden md:flex fixed bottom-5 right-5 z-40 items-center gap-4 bg-white/95 backdrop-blur-md border border-[#E2D6BE] rounded-2xl px-4 py-2.5 shadow-[0_12px_28px_-10px_rgba(31,36,33,0.18)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          showStickyBar
            ? 'translate-y-0 opacity-100'
            : 'translate-y-4 opacity-0 pointer-events-none'
        }`}
      >
        <div className="leading-tight">
          <p className="text-base font-bold text-[#1F2421] tabular-nums">
            {LANDING_CONFIG.PRICE_KZT}
          </p>
          <p className="text-xs text-[#5A605C] mt-0.5">{t.stickyBar.meta}</p>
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
