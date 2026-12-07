import { useEffect, useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import {
  ArrowUpRight,
  ChevronDown,
  Feather,
  Globe,
  Instagram,
  Monitor,
  Moon,
  Play,
  ShieldCheck,
  Snowflake,
  Sparkles,
  Star,
} from 'lucide-react';
import { KaspiButton } from './components/KaspiButton';
import { LANDING_CONFIG, VideoClipConfig } from './config/landingConfig';
import { Language, TRANSLATIONS, VideoSlotCopy } from './data/translations';
import {
  buildKaspiUrl,
  captureTrackingParams,
  trackMetaInitiateCheckout,
} from './utils/tracking';

const SCENARIO_ICONS = [Moon, Monitor, Sparkles, Feather] as const;
const LANG_STORAGE_KEY = 'topmarket8_lang';

const REVEAL_TRANSITION = {
  duration: 0.45,
  ease: [0.16, 1, 0.3, 1] as const,
};

function parseLanguageParam(raw: string | null): Language | null {
  if (!raw) return null;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'kz' || normalized === 'kk') return 'kz';
  if (normalized === 'ru') return 'ru';
  return null;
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
    // Ignore storage/URL access errors in restricted webviews
  }

  return 'ru';
}

function renderSellerHint(text: string, brandName: string) {
  const idx = text.indexOf(brandName);
  if (idx === -1) {
    return text;
  }

  return (
    <>
      {text.slice(0, idx)}
      <span className="font-semibold text-[#1D1B1A]">{brandName}</span>
      {text.slice(idx + brandName.length)}
    </>
  );
}

export default function App() {
  const [lang, setLang] = useState<Language>(getInitialLanguage);
  const [openFaqId, setOpenFaqId] = useState<string | null>('slipping');
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [beforeImgFailed, setBeforeImgFailed] = useState(false);
  const [afterImgFailed, setAfterImgFailed] = useState(false);
  const [textureImgFailed, setTextureImgFailed] = useState(false);
  const [finalImgFailed, setFinalImgFailed] = useState(false);
  const heroCtaRef = useRef<HTMLDivElement | null>(null);

  const t = TRANSLATIONS[lang];
  const productName =
    lang === 'ru'
      ? LANDING_CONFIG.PRODUCT_NAME_RU
      : LANDING_CONFIG.PRODUCT_NAME_KZ;

  // Capture fbclid and UTM parameters into localStorage on initial mount
  useEffect(() => {
    captureTrackingParams();
  }, []);

  // Keep <html lang> and localStorage synced with active language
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

  // Show mobile sticky footer bar & desktop dock only after scrolling past Hero CTA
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

  const kaspiStoreFooterHref = buildKaspiUrl(lang);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FFFDFB] text-[#1D1B1A] flex flex-col">
        {/* 1. Sticky Pearl Header with Contrast Language Switcher */}
        <header className="sticky top-0 z-40 h-[58px] bg-[#FFFDFB]/90 backdrop-blur-md border-b border-[#EFE2DE]">
          <div className="max-w-6xl mx-auto h-full px-3.5 sm:px-6 flex items-center justify-between gap-2 sm:gap-6">
            <a
              href="#top"
              className="font-serif text-[17px] sm:text-xl font-semibold tracking-[0.08em] text-[#1D1B1A] whitespace-nowrap shrink-0"
            >
              {LANDING_CONFIG.BRAND_NAME}
            </a>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div
                role="group"
                aria-label={t.header.langSwitchAria}
                className="inline-flex items-center gap-0.5 p-1 rounded-full bg-[#F8EAE6] border border-[#E7CFC8] shadow-2xs"
              >
                <Globe
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#9A722B] ml-1.5 mr-0.5 shrink-0"
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => handleLanguageChange('kz')}
                  aria-pressed={lang === 'kz'}
                  className={`min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3 py-1 text-xs font-bold tracking-wide rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1B1A] ${
                    lang === 'kz'
                      ? 'bg-[#1D1B1A] text-[#FFFDFB] shadow-xs'
                      : 'text-[#595250] hover:text-[#1D1B1A] hover:bg-white/70'
                  }`}
                >
                  {t.header.langKz}
                </button>
                <button
                  type="button"
                  onClick={() => handleLanguageChange('ru')}
                  aria-pressed={lang === 'ru'}
                  className={`min-h-[36px] sm:min-h-[38px] px-2.5 sm:px-3 py-1 text-xs font-bold tracking-wide rounded-full transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1B1A] ${
                    lang === 'ru'
                      ? 'bg-[#1D1B1A] text-[#FFFDFB] shadow-xs'
                      : 'text-[#595250] hover:text-[#1D1B1A] hover:bg-white/70'
                  }`}
                >
                  {t.header.langRu}
                </button>
              </div>

              <KaspiButton
                label={t.header.ctaShort}
                lang={lang}
                variant="compact"
              />
            </div>
          </div>
        </header>

        <main id="top" className="flex-1">
          {/* 2. Hero Section: Beauty Express / Dewy Glow */}
          <section className="relative overflow-hidden bg-gradient-to-b from-[#FDF4F1] via-[#FFFDFB] to-[#FFFDFB] pt-5 pb-11 sm:pt-10 sm:pb-16 lg:pt-12 lg:pb-16">
            {/* Soft radial dewy light accents */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-[-10%] w-[360px] h-[360px] sm:w-[520px] sm:h-[520px] rounded-full bg-[radial-gradient(circle,rgba(247,214,206,0.45)_0%,rgba(255,253,251,0)_70%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-[-12%] w-[300px] h-[300px] rounded-full bg-[radial-gradient(circle,rgba(243,229,216,0.5)_0%,rgba(255,253,251,0)_72%)]"
            />

            <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-12 items-stretch">
                {/* Left Column: Headline, Copy & Primary Purchase Card */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={REVEAL_TRANSITION}
                  className="lg:col-span-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-[#9A722B]">
                      <span>{t.hero.storeKicker}</span>
                      <span aria-hidden="true" className="text-[#D4A69E]">
                        ·
                      </span>
                      <span className="text-[#595250]">{t.hero.expressTag}</span>
                    </div>

                    <h1 className="font-serif text-[1.875rem] leading-[1.15] sm:text-[2.375rem] lg:text-[2.68rem] font-semibold tracking-[-0.015em] text-[#1D1B1A]">
                      {t.hero.title}
                    </h1>

                    <p className="text-[15px] sm:text-base leading-[1.62] text-[#595250] max-w-xl">
                      {t.hero.subtitle}
                    </p>
                  </div>

                  {/* Mobile Product Visual (inline above purchase module on mobile) */}
                  <div className="lg:hidden">
                    <HeroProductShowcase
                      src={LANDING_CONFIG.PRODUCT_IMAGE_URL}
                      alt={productName}
                      failed={heroImgFailed}
                      onError={() => setHeroImgFailed(true)}
                      fallbackLabel={t.hero.imageFallbackLabel}
                      highlights={t.hero.highlights}
                      caption={t.hero.jarCaption}
                      subcaption={t.hero.jarSubcaption}
                    />
                  </div>

                  {/* Primary Price & Kaspi CTA Module */}
                  <div
                    ref={heroCtaRef}
                    className="bg-white/95 backdrop-blur-sm border border-[#EFE2DE] rounded-3xl p-4 sm:p-5 space-y-3.5 shadow-[0_16px_38px_-18px_rgba(29,27,26,0.12)]"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#F5EAE6] pb-3">
                      <div>
                        <p className="text-[28px] sm:text-[32px] font-bold tracking-tight text-[#1D1B1A] tabular-nums leading-none">
                          {LANDING_CONFIG.PRICE_KZT}
                        </p>
                        <p className="text-xs font-semibold text-[#9A722B] mt-1.5">
                          {t.hero.priceLabel}
                        </p>
                      </div>
                      <p className="text-xs font-medium text-[#595250] sm:text-right">
                        {t.hero.orderMeta}
                      </p>
                    </div>

                    <KaspiButton
                      label={t.hero.ctaText}
                      lang={lang}
                      variant="primary"
                    />

                    <p className="text-[12.5px] leading-relaxed text-[#595250] text-center pt-0.5">
                      {renderSellerHint(
                        t.hero.sellerHint,
                        LANDING_CONFIG.BRAND_NAME
                      )}
                    </p>
                  </div>
                </motion.div>

                {/* Right Column: Desktop Glossy Product Showcase */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...REVEAL_TRANSITION, delay: 0.08 }}
                  className="hidden lg:flex lg:col-span-6"
                >
                  <HeroProductShowcase
                    src={LANDING_CONFIG.PRODUCT_IMAGE_URL}
                    alt={productName}
                    failed={heroImgFailed}
                    onError={() => setHeroImgFailed(true)}
                    fallbackLabel={t.hero.imageFallbackLabel}
                    highlights={t.hero.highlights}
                    caption={t.hero.jarCaption}
                    subcaption={t.hero.jarSubcaption}
                    fillHeight
                  />
                </motion.div>
              </div>
            </div>
          </section>

          {/* 3. Live Texture & Fit Video-Fragments Section */}
          <section className="py-11 sm:py-16 bg-white border-y border-[#EFE2DE]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={REVEAL_TRANSITION}
                className="max-w-2xl mb-7 sm:mb-10"
              >
                <p className="text-[13px] font-semibold tracking-wide text-[#9A722B] mb-1.5">
                  {t.videoShowcase.eyebrow}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D1B1A] leading-snug mb-2.5">
                  {t.videoShowcase.title}
                </h2>
                <p className="text-[15px] leading-relaxed text-[#595250]">
                  {t.videoShowcase.subtitle}
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                {t.videoShowcase.items.map((item, idx) => {
                  const clipConfig =
                    LANDING_CONFIG.VIDEO_CLIPS.find((c) => c.id === item.id) ??
                    LANDING_CONFIG.VIDEO_CLIPS[idx];
                  return (
                    <VideoShowcaseCard
                      key={item.id}
                      clip={clipConfig}
                      copy={item}
                      liveLabel={t.videoShowcase.liveLabel}
                      index={idx}
                    />
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3.5 Before & After Effect */}
          <section className="py-11 sm:py-16 bg-[#FDF6F4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={REVEAL_TRANSITION}
                className="max-w-2xl mb-7 sm:mb-10"
              >
                <p className="text-[13px] font-semibold tracking-wide text-[#9A722B] mb-1.5">
                  {t.beforeAfter.eyebrow}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D1B1A] leading-snug mb-2.5">
                  {t.beforeAfter.title}
                </h2>
                <p className="text-[15px] leading-relaxed text-[#595250]">
                  {t.beforeAfter.subtitle}
                </p>
              </motion.div>

              <div className="grid grid-cols-2 gap-3 sm:gap-6">
                {/* Before Card */}
                <motion.article
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={REVEAL_TRANSITION}
                  className="bg-white border border-[#EFE2DE] rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col shadow-[0_10px_28px_-18px_rgba(29,27,26,0.1)]"
                >
                  <div className="aspect-[4/3] w-full bg-[#FDF8F6] relative overflow-hidden">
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
                      <div className="w-full h-full bg-gradient-to-br from-[#F8EAE6] via-[#FFFDFB] to-[#F3E5D8] flex items-center justify-center p-4 text-center">
                        <span className="font-serif text-base text-[#9A722B]">
                          {t.beforeAfter.beforeLabel}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 sm:p-5 space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                      <h3 className="text-sm sm:text-base font-semibold text-[#1D1B1A]">
                        {t.beforeAfter.beforeLabel}
                      </h3>
                      <span className="text-[11px] sm:text-xs text-[#595250] tabular-nums">
                        {t.beforeAfter.beforeTime}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#595250]">
                      {t.beforeAfter.beforeNote}
                    </p>
                  </div>
                </motion.article>

                {/* After Card */}
                <motion.article
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ ...REVEAL_TRANSITION, delay: 0.06 }}
                  className="bg-white border border-[#E2C9B8] rounded-2xl sm:rounded-3xl overflow-hidden flex flex-col shadow-[0_12px_32px_-16px_rgba(154,114,43,0.16)]"
                >
                  <div className="aspect-[4/3] w-full bg-[#FDF8F6] relative overflow-hidden">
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
                      <div className="w-full h-full bg-gradient-to-br from-[#F8EAE6] via-[#FFFDFB] to-[#F3E5D8] flex items-center justify-center p-4 text-center">
                        <span className="font-serif text-base text-[#9A722B]">
                          {t.beforeAfter.afterLabel}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 sm:p-5 space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-1">
                      <h3 className="text-sm sm:text-base font-semibold text-[#1D1B1A]">
                        {t.beforeAfter.afterLabel}
                      </h3>
                      <span className="text-[11px] sm:text-xs font-semibold text-[#9A722B] tabular-nums">
                        {t.beforeAfter.afterTime}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-relaxed text-[#4E4745]">
                      {t.beforeAfter.afterNote}
                    </p>
                  </div>
                </motion.article>
              </div>

              {/* 3-Metric Summary Strip */}
              <div className="mt-4 sm:mt-5 bg-white border border-[#EFE2DE] rounded-2xl px-4 sm:px-6 py-4 grid grid-cols-3 gap-3 sm:gap-6 divide-x divide-[#F2E5E1]">
                {t.beforeAfter.highlights.map((item) => (
                  <div key={item.metric} className="pl-3 first:pl-0">
                    <p className="font-serif text-xl sm:text-2xl font-semibold text-[#1D1B1A] tabular-nums leading-tight">
                      {item.metric}
                    </p>
                    <p className="text-[11px] sm:text-xs text-[#595250] mt-0.5 leading-snug">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-[11px] text-[#7A7270]">
                {t.beforeAfter.disclaimer}
              </p>
            </div>
          </section>

          {/* 4. Real-Life Scenarios: When HOUMAI Patches Help Most */}
          <section className="py-11 sm:py-16 bg-white border-y border-[#EFE2DE]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={REVEAL_TRANSITION}
                className="max-w-2xl mb-7 sm:mb-10"
              >
                <p className="text-[13px] font-semibold tracking-wide text-[#9A722B] mb-1.5">
                  {t.scenarios.eyebrow}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D1B1A] leading-snug mb-2.5">
                  {t.scenarios.title}
                </h2>
                <p className="text-[15px] leading-relaxed text-[#595250]">
                  {t.scenarios.subtitle}
                </p>
              </motion.div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {t.scenarios.items.map((item, idx) => {
                  const Icon = SCENARIO_ICONS[idx % SCENARIO_ICONS.length];
                  return (
                    <motion.article
                      key={item.id}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ ...REVEAL_TRANSITION, delay: idx * 0.05 }}
                      className="bg-[#FDF8F6] border border-[#EFE2DE] rounded-2xl p-5 flex flex-col gap-3"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F8EAE6] to-[#F3E5D8] text-[#9A722B] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <h3 className="text-base font-semibold text-[#1D1B1A] leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#595250]">
                        {item.description}
                      </p>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. How to Use (3 Simple Steps) */}
          <section className="py-11 sm:py-16 bg-[#FDF6F4]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={REVEAL_TRANSITION}
                className="max-w-2xl mb-7 sm:mb-10"
              >
                <p className="text-[13px] font-semibold tracking-wide text-[#9A722B] mb-1.5">
                  {t.steps.eyebrow}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D1B1A] leading-snug mb-2">
                  {t.steps.title}
                </h2>
                <p className="text-[15px] leading-relaxed text-[#595250]">
                  {t.steps.subtitle}
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                {t.steps.items.map((step, idx) => (
                  <motion.article
                    key={step.number}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ ...REVEAL_TRANSITION, delay: idx * 0.06 }}
                    className="bg-white border border-[#EFE2DE] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_8px_24px_-16px_rgba(29,27,26,0.08)]"
                  >
                    <div className="space-y-2.5">
                      <span className="inline-block font-serif text-2xl font-semibold text-[#C59B4A] tabular-nums">
                        {step.number}
                      </span>
                      <h3 className="text-base font-semibold text-[#1D1B1A] leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#595250]">
                        {step.description}
                      </p>
                    </div>

                    {step.tip && (
                      <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#FDF8F6] text-[13px] leading-snug text-[#4E4745]">
                        <Snowflake
                          className="w-4 h-4 text-[#9A722B] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{step.tip}</span>
                      </div>
                    )}
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* 6. Product Passport & Specifications */}
          <section className="py-11 sm:py-16 bg-white border-y border-[#EFE2DE]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={REVEAL_TRANSITION}
                  className="lg:col-span-5 flex flex-col justify-between gap-5"
                >
                  <div>
                    <p className="text-[13px] font-semibold tracking-wide text-[#9A722B] mb-1.5">
                      {t.passport.eyebrow}
                    </p>
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D1B1A] leading-snug mb-2.5">
                      {t.passport.title}
                    </h2>
                    <p className="text-[15px] leading-relaxed text-[#595250]">
                      {t.passport.subtitle}
                    </p>
                  </div>

                  <div className="rounded-3xl overflow-hidden border border-[#EFE2DE] bg-white flex flex-col flex-1 shadow-[0_12px_32px_-18px_rgba(29,27,26,0.1)]">
                    <div className="aspect-[4/3] lg:flex-1 w-full relative overflow-hidden bg-white">
                      {!textureImgFailed ? (
                        <img
                          src={LANDING_CONFIG.TEXTURE_IMAGE_URL}
                          alt={t.passport.imageCaption}
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          onError={() => setTextureImgFailed(true)}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full min-h-[220px] bg-gradient-to-br from-[#F8EAE6] via-[#FFFDFB] to-[#F3E5D8] flex items-center justify-center p-6 text-center">
                          <span className="font-serif text-lg text-[#9A722B]">
                            {t.passport.imageCaption}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="px-4 py-3 bg-[#FDF8F6] border-t border-[#EFE2DE] text-[13px] text-[#595250]">
                      {t.passport.imageCaption}
                    </div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ ...REVEAL_TRANSITION, delay: 0.06 }}
                  className="lg:col-span-7 bg-white border border-[#EFE2DE] rounded-3xl px-5 sm:px-7 py-2 divide-y divide-[#F2E5E1] flex flex-col justify-center shadow-[0_12px_32px_-18px_rgba(29,27,26,0.08)]"
                >
                  {t.passport.specs.map((spec) => (
                    <div
                      key={spec.id}
                      className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 sm:gap-6"
                    >
                      <span className="text-xs sm:text-[13px] font-semibold text-[#9A722B] shrink-0 sm:w-44">
                        {spec.label}
                      </span>
                      <span className="text-sm sm:text-[15px] font-medium text-[#1D1B1A] leading-relaxed sm:text-right">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </section>

          {/* 7. Customer Reviews (TopMarket8 on Kaspi.kz) */}
          <section className="py-11 sm:py-16 bg-[#FDF6F4] border-t border-[#EFE2DE]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7 sm:mb-10">
                <div>
                  <p className="text-[13px] font-semibold tracking-wide text-[#9A722B] mb-1.5">
                    {t.reviews.eyebrow}
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D1B1A] leading-snug">
                    {t.reviews.title}
                  </h2>
                </div>

                <div className="flex items-center gap-3 bg-white border border-[#EFE2DE] rounded-2xl px-4 py-2.5 self-start sm:self-auto shadow-2xs">
                  <span className="font-serif text-2xl font-semibold text-[#1D1B1A] tabular-nums leading-none">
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
                    <p className="text-xs text-[#595250] tabular-nums">
                      {t.reviews.ratingMeta}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                {t.reviews.items.map((review, idx) => (
                  <motion.article
                    key={review.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ ...REVEAL_TRANSITION, delay: idx * 0.05 }}
                    className="bg-white border border-[#EFE2DE] rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-[0_8px_24px_-16px_rgba(29,27,26,0.08)]"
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
                        <span className="text-xs text-[#595250]">
                          {review.date}
                        </span>
                      </div>

                      <p className="text-sm leading-relaxed text-[#1D1B1A]">
                        «{review.text}»
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#F5EAE6] flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="font-medium text-[#1D1B1A]">
                        <span>{review.author}</span>
                        <span
                          aria-hidden="true"
                          className="mx-1.5 text-[#C59B4A]"
                        >
                          ·
                        </span>
                        <span className="text-[#595250]">{review.city}</span>
                      </div>
                      <span className="text-[#9A722B] font-medium">
                        {t.reviews.verifiedLabel}
                      </span>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>

          {/* 8. FAQ Accordion */}
          <section className="py-11 sm:py-16 bg-white border-y border-[#EFE2DE]">
            <div className="max-w-3xl mx-auto px-4 sm:px-6">
              <div className="mb-7 sm:mb-8">
                <p className="text-[13px] font-semibold tracking-wide text-[#9A722B] mb-1.5">
                  {t.faq.eyebrow}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1D1B1A] leading-snug">
                  {t.faq.title}
                </h2>
              </div>

              <div className="divide-y divide-[#EFE2DE] border-y border-[#EFE2DE]">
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
                        <span className="text-[15px] sm:text-base font-semibold text-[#1D1B1A] leading-snug">
                          {faq.question}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-[#9A722B] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="pb-4 pr-6 text-sm leading-relaxed text-[#595250]">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 9. Final Purchase Card CTA */}
          <section className="py-11 sm:py-16 bg-gradient-to-b from-[#FFFDFB] to-[#FDF6F4]">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={REVEAL_TRANSITION}
                className="bg-white border border-[#EFE2DE] rounded-3xl overflow-hidden shadow-[0_18px_46px_-22px_rgba(29,27,26,0.16)]"
              >
                <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                  <div className="md:col-span-5 aspect-[3/4] max-h-[380px] md:max-h-none md:aspect-auto bg-[#FDF8F6] relative overflow-hidden flex items-center justify-center">
                    {!finalImgFailed ? (
                      <img
                        src={LANDING_CONFIG.FINAL_CARD_IMAGE_URL}
                        alt={productName}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => setFinalImgFailed(true)}
                        className="w-full h-full object-contain md:object-cover object-center"
                      />
                    ) : (
                      <div className="w-full h-full min-h-[240px] bg-gradient-to-br from-[#F8EAE6] via-[#FFFDFB] to-[#F3E5D8] flex items-center justify-center p-6 text-center">
                        <span className="font-serif text-lg text-[#9A722B]">
                          {t.hero.imageFallbackLabel}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="md:col-span-7 p-5 sm:p-8 flex flex-col justify-between gap-5">
                    <div className="space-y-2.5">
                      <p className="text-[13px] font-semibold tracking-wide text-[#9A722B]">
                        {t.finalCta.eyebrow}
                      </p>
                      <h2 className="font-serif text-2xl sm:text-[1.75rem] font-semibold text-[#1D1B1A] leading-snug">
                        {t.finalCta.title}
                      </h2>
                      <p className="text-sm font-medium text-[#1D1B1A]">
                        {t.finalCta.productName}
                      </p>
                      <p className="text-xs text-[#595250]">
                        {t.finalCta.packageNote}
                      </p>
                    </div>

                    <div className="space-y-3.5 pt-3 border-t border-[#EFE2DE]">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <span className="text-[28px] font-bold text-[#1D1B1A] tabular-nums leading-none">
                          {LANDING_CONFIG.PRICE_KZT}
                        </span>
                        <span className="text-[13px] font-semibold text-[#9A722B]">
                          {t.finalCta.priceMeta}
                        </span>
                      </div>

                      <KaspiButton
                        label={t.finalCta.ctaText}
                        lang={lang}
                        variant="primary"
                      />

                      <div className="space-y-2 pt-0.5 text-center">
                        <p className="text-[12.5px] leading-relaxed text-[#595250]">
                          {renderSellerHint(
                            t.finalCta.sellerHint,
                            LANDING_CONFIG.BRAND_NAME
                          )}
                        </p>

                        <div className="flex items-center justify-center gap-1.5 text-xs text-[#595250]">
                          <ShieldCheck
                            className="w-4 h-4 text-[#9A722B] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{t.finalCta.guaranteeNote}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>
        </main>

        {/* 10. Footer with Instagram, TopMarket8 Kaspi link (rel="noopener") & Disclaimer */}
        <footer className="border-t border-[#EFE2DE] bg-[#FFFDFB] pt-8 pb-24 md:pb-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-5">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#595250]">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-2">
                <span className="font-semibold text-[#1D1B1A]">
                  {t.footer.copyright}
                </span>
                <span aria-hidden="true" className="text-[#D4A69E]">
                  ·
                </span>
                <a
                  href={kaspiStoreFooterHref}
                  target="_blank"
                  rel="noopener"
                  onClick={() => trackMetaInitiateCheckout()}
                  className="inline-flex items-center gap-1 font-medium text-[#1D1B1A] hover:text-[#F14635] underline decoration-[#E0CDC7] underline-offset-4 transition-colors"
                >
                  <span>{t.footer.kaspiStoreLink}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <a
                href={LANDING_CONFIG.INSTAGRAM_URL}
                target="_blank"
                rel="noopener"
                aria-label={`${t.footer.instagramPrompt} ${t.footer.instagramHandle}`}
                className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E7CFC8] hover:border-[#9A722B] hover:bg-[#FDF6F4] text-[#1D1B1A] shadow-2xs transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9A722B]"
              >
                <Instagram
                  className="w-4 h-4 text-[#9A722B] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[#595250] font-normal">
                  {t.footer.instagramPrompt}
                </span>
                <span className="font-semibold text-[#1D1B1A]">
                  {t.footer.instagramHandle}
                </span>
              </a>
            </div>

            <p className="text-[11px] leading-relaxed text-[#7A7270] text-center sm:text-left border-t border-[#F4EAE6] pt-4">
              {t.footer.disclaimer}
            </p>
          </div>
        </footer>

        {/* Mobile Sticky Bottom CTA Bar (compact <= 62px, appears below Hero CTA) */}
        <div
          aria-hidden={!showStickyBar}
          className={`md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFDFB]/95 backdrop-blur-md border-t border-[#EFE2DE] px-3.5 py-2 shadow-[0_-10px_28px_-14px_rgba(29,27,26,0.18)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showStickyBar
              ? 'translate-y-0 opacity-100'
              : 'translate-y-full opacity-0 pointer-events-none'
          }`}
        >
          <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
            <div className="min-w-0">
              <p className="text-[18px] font-bold text-[#1D1B1A] tabular-nums leading-tight">
                {LANDING_CONFIG.PRICE_KZT}
              </p>
              <p className="text-xs text-[#595250] truncate">
                {t.stickyBar.meta}
              </p>
            </div>

            <KaspiButton
              label={t.stickyBar.ctaText}
              lang={lang}
              variant="sticky"
            />
          </div>
        </div>

        {/* Desktop Floating Corner Dock */}
        <div
          aria-hidden={!showStickyBar}
          className={`hidden md:flex fixed bottom-5 right-5 z-40 items-center gap-4 bg-[#FFFDFB]/95 backdrop-blur-md border border-[#E7CFC8] rounded-2xl px-4 py-2.5 shadow-[0_14px_32px_-12px_rgba(29,27,26,0.18)] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            showStickyBar
              ? 'translate-y-0 opacity-100'
              : 'translate-y-4 opacity-0 pointer-events-none'
          }`}
        >
          <div className="leading-tight">
            <p className="text-base font-bold text-[#1D1B1A] tabular-nums">
              {LANDING_CONFIG.PRICE_KZT}
            </p>
            <p className="text-xs text-[#595250] mt-0.5">{t.stickyBar.meta}</p>
          </div>

          <KaspiButton
            label={t.stickyBar.ctaText}
            lang={lang}
            variant="sticky"
          />
        </div>
      </div>
    </MotionConfig>
  );
}

interface HeroProductShowcaseProps {
  src: string;
  alt: string;
  failed: boolean;
  onError: () => void;
  fallbackLabel: string;
  highlights: [string, string, string];
  caption: string;
  subcaption: string;
  fillHeight?: boolean;
}

function HeroProductShowcase({
  src,
  alt,
  failed,
  onError,
  fallbackLabel,
  highlights,
  caption,
  subcaption,
  fillHeight = false,
}: HeroProductShowcaseProps) {
  return (
    <div
      className={`w-full rounded-3xl overflow-hidden border border-[#EFE2DE] bg-white flex flex-col shadow-[0_20px_50px_-24px_rgba(154,114,43,0.18)] ${
        fillHeight ? 'h-full' : ''
      }`}
    >
      <div
        className={`relative w-full overflow-hidden bg-gradient-to-b from-[#FDF8F6] to-white ${
          fillHeight
            ? 'flex-1 min-h-[380px] max-h-[550px]'
            : 'aspect-[4/5] max-h-[450px]'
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
          <div className="w-full h-full bg-gradient-to-br from-[#F8EAE6] via-[#FFFDFB] to-[#F3E5D8] flex flex-col items-center justify-center p-8 text-center">
            <span className="font-serif text-xl font-semibold text-[#9A722B]">
              {fallbackLabel}
            </span>
          </div>
        )}

        {/* Measured subtle contrast scrim at bottom for readable floating advantage plaques */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 via-black/10 to-transparent"
        />

        {/* Gentle live-floating benefit plaques */}
        <div className="absolute inset-x-3 bottom-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {highlights.map((label, idx) => (
            <motion.span
              key={label}
              animate={{ y: [0, idx % 2 === 0 ? -3 : -2, 0] }}
              transition={{
                duration: 3.4 + idx * 0.6,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="px-2.5 sm:px-3 py-1.5 rounded-full bg-white/92 backdrop-blur-md border border-[#EFE2DE] text-[11px] sm:text-xs font-semibold text-[#1D1B1A] shadow-sm whitespace-nowrap shrink-0"
            >
              {label}
            </motion.span>
          ))}
        </div>
      </div>

      <div className="px-4 py-3 bg-white border-t border-[#EFE2DE] flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
        <span className="font-semibold text-[#1D1B1A]">{caption}</span>
        <span className="text-[#595250]">{subcaption}</span>
      </div>
    </div>
  );
}

interface VideoShowcaseCardProps {
  clip: VideoClipConfig;
  copy: VideoSlotCopy;
  liveLabel: string;
  index: number;
}

function VideoShowcaseCard({
  clip,
  copy,
  liveLabel,
  index,
}: VideoShowcaseCardProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const hasRealVideo = Boolean(clip.videoUrl) && !videoFailed;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ ...REVEAL_TRANSITION, delay: index * 0.06 }}
      className="bg-[#FDF8F6] border border-[#EFE2DE] rounded-3xl overflow-hidden flex flex-col shadow-[0_10px_30px_-18px_rgba(29,27,26,0.1)]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-white">
        {hasRealVideo ? (
          <video
            src={clip.videoUrl}
            poster={clip.posterUrl}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : !posterFailed ? (
          <motion.img
            src={clip.posterUrl}
            alt={copy.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setPosterFailed(true)}
            animate={{ scale: [1, 1.045, 1] }}
            transition={{
              duration: 7 + index * 1.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#F8EAE6] via-[#FFFDFB] to-[#F3E5D8] flex items-center justify-center p-6 text-center">
            <span className="font-serif text-base text-[#9A722B]">
              {copy.title}
            </span>
          </div>
        )}

        {/* Glossy dewy sheen pass over the frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent dewy-sheen"
        />

        {/* Measured bottom scrim for clear duration & fragment meta */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/65 via-black/25 to-transparent"
        />

        <div className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2 text-xs text-white">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
            <span>{liveLabel}</span>
          </span>
          <span className="tabular-nums font-semibold text-white/95">
            {copy.durationHint}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5 space-y-2 flex-1 flex flex-col justify-between bg-white border-t border-[#EFE2DE]">
        <div className="space-y-1.5">
          <h3 className="text-base font-semibold text-[#1D1B1A] leading-snug">
            {copy.title}
          </h3>
          <p className="text-sm leading-relaxed text-[#595250]">
            {copy.caption}
          </p>
        </div>

        <p className="pt-2.5 border-t border-[#F5EAE6] text-xs leading-relaxed text-[#9A722B] font-medium">
          {copy.practicalBenefit}
        </p>
      </div>
    </motion.article>
  );
}
