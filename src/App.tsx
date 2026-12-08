import React, { useEffect, useRef, useState } from 'react';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import CustomOrderBuilder from './components/CustomOrderBuilder';
import DesignGallery from './components/DesignGallery';
import LoomHeritageSection from './components/LoomHeritageSection';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import StudioMap from './components/StudioMap';
import TailoringCraftSection from './components/TailoringCraftSection';
import {
  buildWhatsAppUrl,
  Language,
  MotifPatternId,
  SilkShadeId,
  STUDIO_INFO,
  UI_COPY,
} from './data/studioData';

const AariHoop3D = React.lazy(() => import('./components/AariHoop3D'));

export default function App() {
  const [lang] = useState<Language>('en');
  const [silkShade, setSilkShade] = useState<SilkShadeId>('burgundy');
  const [motif, setMotif] = useState<MotifPatternId>('lotus');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [quickConnectOpen, setQuickConnectOpen] = useState(false);
  const quickConnectRef = useRef<HTMLDivElement | null>(null);

  const copy = UI_COPY[lang];

  useEffect(() => {
    if (window.location.hash !== '#home') return;
    window.history.replaceState(
      window.history.state,
      '',
      `${window.location.pathname}${window.location.search}`
    );
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [mobileNavOpen]);

  // Top-level Google Maps Platform quota listener (Case A — Demo Key defense)
  useEffect(() => {
    const onQuotaExceeded = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  useEffect(() => {
    if (!quickConnectOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQuickConnectOpen(false);
    };
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!(event.target instanceof Node) || !quickConnectRef.current?.contains(event.target)) {
        setQuickConnectOpen(false);
      }
    };

    document.addEventListener('keydown', closeOnEscape);
    document.addEventListener('pointerdown', closeOnOutsideClick);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.removeEventListener('pointerdown', closeOnOutsideClick);
    };
  }, [quickConnectOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const generalWhatsAppUrl = buildWhatsAppUrl(
    lang === 'ta'
      ? 'வணக்கம் இழை Designers! ஆரி எம்பிராய்டரி பிளவுஸ் மற்றும் தையல் சேவைகள் குறித்து விவரம் அறிய விரும்புகிறேன்.'
      : 'Hello இழை Designers! I would like to enquire about Aari embroidery blouses and custom tailoring.'
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#221519] font-body">
      {/* Google Maps Platform Demo Quota Notice (only visible if quota is reached) */}
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Strict 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 border-b border-[#E4D7C5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <a
            href="/"
            className="inline-flex items-baseline gap-1.5 whitespace-nowrap shrink-0 group"
          >
            <span className="font-calligraphy text-[1.8rem] sm:text-[2rem] leading-none text-[#8A6216] group-hover:text-[#15574C] transition-colors">
              இழை
            </span>
            <span className="font-display italic font-medium text-[1.45rem] sm:text-[1.6rem] leading-none tracking-[-0.01em] text-[#0F3D36]">
              Designers
            </span>
          </a>

          {/* Clean Single-Line Nav Links */}
          <nav
            className={`hidden lg:flex items-center gap-5 xl:gap-7 text-xs sm:text-sm font-medium text-[#5A464C] ${
              lang === 'en' ? 'tracking-[0.03em]' : 'tracking-normal'
            }`}
            aria-label="Primary navigation"
          >
            <a
              href="/"
              className="hover:text-[#0F3D36] hover:underline underline-offset-4 decoration-[#B88A2E] transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.studio}
            </a>
            <a
              href="#collections"
              className="hover:text-[#0F3D36] hover:underline underline-offset-4 decoration-[#B88A2E] transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.collections}
            </a>
            <a
              href="#heritage"
              className="hover:text-[#0F3D36] hover:underline underline-offset-4 decoration-[#B88A2E] transition-colors whitespace-nowrap shrink-0"
            >
              {lang === 'ta' ? 'பாரம்பரியம்' : 'Heritage'}
            </a>
            <a
              href="#custom-order"
              className="hover:text-[#0F3D36] hover:underline underline-offset-4 decoration-[#B88A2E] transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.order}
            </a>
            <a
              href="#visit-us"
              className="hover:text-[#0F3D36] hover:underline underline-offset-4 decoration-[#B88A2E] transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.visit}
            </a>
          </nav>

          <button
            type="button"
            className="lg:hidden inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E4D7C5] text-[#0F3D36] transition-colors hover:bg-[#F4EDE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6216]"
            aria-label={mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileNavOpen}
            aria-controls="mobile-primary-navigation"
            onClick={() => setMobileNavOpen((open) => !open)}
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        <nav
          id="mobile-primary-navigation"
          className={`${mobileNavOpen ? 'grid' : 'hidden'} lg:hidden grid-cols-2 gap-2 border-t border-[#E4D7C5] bg-[#FAF7F2] px-4 py-3`}
          aria-label="Mobile navigation"
        >
          {[
            [copy.nav.studio, '/'],
            [copy.nav.collections, '#collections'],
            [lang === 'ta' ? 'பாரம்பரியம்' : 'Heritage', '#heritage'],
            [copy.nav.order, '#custom-order'],
            [copy.nav.visit, '#visit-us'],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-11 items-center rounded-xl border border-[#E4D7C5] bg-white/70 px-3 text-sm font-medium text-[#3D3034] transition-colors hover:border-[#B88A2E]/60 hover:bg-[#F4EDE3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8A6216]"
            >
              {label}
            </a>
          ))}
        </nav>
      </header>

      <main>
        {/* HERO & INTERACTIVE 3D AARI ATELIER */}
        <section
          aria-labelledby="home-heading"
          className="relative overflow-hidden silk-canvas-bg pt-10 pb-16 lg:pt-14 lg:pb-24"
        >
          {/* Unique Hero PNG Overlay: Rosewood Aari Hook Needle & 24k Gold Zari Spool */}
          <img
            src="/src/assets/overlays/aari_needle_spool.webp"
            alt=""
            aria-hidden="true"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="pointer-events-none select-none mix-blend-multiply hidden xl:block absolute top-2 right-3 2xl:right-10 w-40 2xl:w-48 opacity-90 -rotate-6 z-0"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
            {/* Editorial Headline & Direct Action Split */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(520px,0.85fr)] gap-8 lg:gap-10 items-end mb-10">
              <div>
                <h1
                  id="home-heading"
                  className={`text-[#221519] text-balance ${
                    lang === 'ta'
                      ? 'font-calligraphy text-[clamp(2.15rem,4vw,3.45rem)] leading-[1.28]'
                      : 'font-display font-medium text-[clamp(2.7rem,5vw,4.35rem)] leading-[1.03] tracking-[-0.015em]'
                  }`}
                >
                  {lang === 'en' ? (
                    <>
                      Heirloom Aari embroidery crafted{' '}
                      <em className="italic font-normal text-[#15574C]">stitch by stitch.</em>
                    </>
                  ) : (
                    <>
                      ஒவ்வொரு தையலிலும்{' '}
                      <span className="text-[#15574C]">பாரம்பரிய ஆரி கைவினை நேர்த்தி.</span>
                    </>
                  )}
                </h1>
              </div>

              <div className="flex flex-col justify-end">
                <p className="text-[15.5px] sm:text-[16.5px] text-[#5A464C] leading-[1.58] font-normal max-w-[760px] lg:pb-1">
                  {copy.hero.subcopy}
                </p>
              </div>
            </div>

            {/* Full-Width Interactive 3D Aari Embroidery Hoop Stage */}
            <React.Suspense
              fallback={
                <div
                  className="h-[360px] w-full rounded-2xl border border-[#D4AF5A]/25 bg-[#0A2924] sm:h-[440px] md:h-[500px] lg:h-[580px]"
                  role="status"
                  aria-label="Loading the interactive Aari atelier"
                />
              }
            >
              <AariHoop3D
                lang={lang}
                silkShade={silkShade}
                onSilkShadeChange={setSilkShade}
                motif={motif}
                onMotifChange={setMotif}
              />
            </React.Suspense>

            {/* Full-Width 3-Column Atelier Highlights Strip Below Hero */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8 border-t border-[#E4D7C5]">
              <div>
                <p
                  className={`text-xs text-[#6B575D] font-medium flex items-baseline gap-1.5 ${
                    lang === 'en' ? 'tracking-[0.06em]' : 'tracking-normal'
                  }`}
                >
                  <span className="font-numeral text-xs font-semibold tracking-[0.08em] text-[#B88A2E]">01</span>
                  <span>{lang === 'ta' ? 'தையலக முகவரி' : 'Atelier Location'}</span>
                </p>
                <p className="font-editorial text-[1.65rem] sm:text-[1.95rem] font-semibold text-[#221519] mt-1 leading-tight">
                  {lang === 'ta' ? 'ஊரப்பாக்கம்' : 'Urapakkam'}
                </p>
                <p className="text-xs text-[#8A6216] mt-1 font-medium">
                  {lang === 'ta' ? 'சிவன் கோவில் அருகில், சென்னை' : 'Near Shivan Temple, Chennai'}
                </p>
              </div>

              <div>
                <p
                  className={`text-xs text-[#6B575D] font-medium flex items-baseline gap-1.5 ${
                    lang === 'en' ? 'tracking-[0.06em]' : 'tracking-normal'
                  }`}
                >
                  <span className="font-numeral text-xs font-semibold tracking-[0.08em] text-[#B88A2E]">02</span>
                  <span>{lang === 'ta' ? 'நிறுவன அடையாளம்' : 'Atelier Heritage'}</span>
                </p>
                <p className="font-editorial text-[1.65rem] sm:text-[1.95rem] font-semibold text-[#221519] mt-1 leading-tight">
                  {lang === 'ta' ? 'பெண்கள் தையலகம்' : 'Women-Owned'}
                </p>
                <p className="text-xs text-[#6B575D] mt-1">
                  {lang === 'ta' ? 'தனிப்பட்ட ஆலோசனை & அளவு' : 'Personal bridal fittings'}
                </p>
              </div>

              <div>
                <p
                  className={`text-xs text-[#6B575D] font-medium flex items-baseline gap-1.5 ${
                    lang === 'en' ? 'tracking-[0.06em]' : 'tracking-normal'
                  }`}
                >
                  <span className="font-numeral text-xs font-semibold tracking-[0.08em] text-[#B88A2E]">03</span>
                  <span>{lang === 'ta' ? 'முக்கிய சேவைகள்' : 'Specialties'}</span>
                </p>
                <p className="font-editorial text-[1.65rem] sm:text-[1.95rem] font-semibold text-[#221519] mt-1 leading-tight">
                  {lang === 'ta' ? 'ஆரி & தையல்' : 'Aari & Tailoring'}
                </p>
                <p className="text-xs text-[#6B575D] mt-1">
                  {lang === 'ta' ? 'பிளவுஸ், சல்வார், ப்ரீ-பிளீட்டிங்' : 'Blouses, salwars, pre-pleating'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CURATED REAL-WORLD DESIGN GALLERY */}
        <DesignGallery lang={lang} />

        {/* CLASSIC SILK LOOM & AARI HERITAGE SECTION (HD TRANSPARENT PNG) */}
        <LoomHeritageSection lang={lang} />

        {/* CLASSIC INDIAN STEEL SCISSORS & MASTER PATTERN CUTTING SECTION (HD TRANSPARENT PNG) */}
        <TailoringCraftSection lang={lang} />

        {/* CUSTOM BRIDAL & TAILORING MESSAGE COMPOSER (WHATSAPP) */}
        <CustomOrderBuilder lang={lang} defaultSilkShade={silkShade} />

        {/* SEARCH-FRIENDLY LOCAL SERVICE FAQ */}
        <section
          id="aari-faq"
          aria-labelledby="aari-faq-heading"
          className="relative border-t border-[#E4D7C5] bg-[#FAF7F2] py-16 lg:py-20"
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-8">
            <h2 id="aari-faq-heading" className="max-w-3xl text-[#221519] font-display text-3xl sm:text-[2.85rem] font-medium leading-[1.08] tracking-[-0.01em]">
              Aari embroidery and bridal tailoring in Urapakkam, Chennai
            </h2>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
              <article className="rounded-2xl border border-[#E4D7C5] bg-[#F4EDE3] p-6">
                <h3 className="font-editorial text-xl font-semibold text-[#0F3D36]">
                  Where can I get bridal Aari work in Urapakkam?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B575D]">
                  இழை Designers provides bespoke bridal Aari embroidery and Kanchipuram blouse work near Shivan Temple in Urapakkam, Chennai.
                </p>
              </article>
              <article className="rounded-2xl border border-[#E4D7C5] bg-[#F4EDE3] p-6">
                <h3 className="font-editorial text-xl font-semibold text-[#0F3D36]">
                  Does the atelier work on Kanchipuram silk blouses?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B575D]">
                  Yes. We create pattern-drafted bridal blouses with Aari embroidery, antique zari, pearls and Kanchipuram silk-matched finishing.
                </p>
              </article>
              <article className="rounded-2xl border border-[#E4D7C5] bg-[#F4EDE3] p-6">
                <h3 className="font-editorial text-xl font-semibold text-[#0F3D36]">
                  What ladies tailoring services are available?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B575D]">
                  Custom ladies blouses, salwars, fitting alterations and bridal tailoring consultations are available by appointment.
                </p>
              </article>
              <article className="rounded-2xl border border-[#E4D7C5] bg-[#F4EDE3] p-6">
                <h3 className="font-editorial text-xl font-semibold text-[#0F3D36]">
                  Is saree pre-pleating available in Urapakkam?
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B575D]">
                  Yes. Silk saree pre-pleating and box-folding services are available at the Urapakkam atelier.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* VISIT OUR URAPAKKAM STUDIO & INTERACTIVE GOOGLE MAP */}
        <section
          id="visit-us"
          aria-labelledby="visit-us-heading"
          className="relative overflow-hidden section-optimize py-20 lg:py-28 border-t border-[#E4D7C5]"
        >
          <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">

            <div className="max-w-2xl mb-12">
              <h2
                id="visit-us-heading"
                className={`text-[#221519] text-balance ${
                  lang === 'ta'
                    ? 'font-editorial text-3xl sm:text-4xl font-semibold leading-[1.24]'
                    : 'font-display text-4xl sm:text-[2.85rem] lg:text-[3.2rem] font-medium leading-[1.08] tracking-[-0.01em]'
                }`}
              >
                {lang === 'en' ? (
                  <>
                    Visit{' '}
                    <span className="font-calligraphy text-[0.94em] text-[#8A6216]">இழை</span>{' '}
                    <em className="italic font-normal text-[#15574C]">Designers</em> for Aari work near Shivan Temple
                  </>
                ) : (
                  <>
                    சிவன் கோவில் அருகே ஆரி வேலைக்காக{' '}
                    <span className="font-calligraphy text-[#15574C]">இழை Designers</span>
                  </>
                )}
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Interactive Google Maps Platform Map */}
              <div className="lg:col-span-12">
                <StudioMap lang={lang} quotaExceeded={quotaExceeded} />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ROYAL PEACOCK EMERALD SILK FOOTER */}
      <footer className="relative overflow-hidden bg-[#082420] text-[#E8D7B8] border-t border-[#D4AF5A]/25 pb-20 sm:pb-12 pt-14">
        {/* Unique Footer PNG Overlay: 24k Gold Zari Corner Filigree */}
        <img
          src="/src/assets/overlays/footer_zari_filigree.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="png-overlay-dark absolute top-0 right-0 w-44 sm:w-56 rotate-90 opacity-45 z-0"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#D4AF5A]/15">
            <div className="md:col-span-6">
              <p className="inline-flex items-baseline gap-2">
                <span className="font-calligraphy text-3xl text-[#D4AF5A] leading-none">
                  இழை
                </span>
                <span className="font-display italic font-medium text-2xl text-[#FAF7F2] leading-none">
                  Designers
                </span>
              </p>
              <p className="text-sm text-[#E8D7B8]/80 mt-2.5 max-w-md leading-relaxed">
                {copy.footer.tagline}
              </p>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <p className="text-xs font-semibold text-[#D4AF5A] mb-3">
                {lang === 'ta' ? 'விரைவு இணைப்புகள்' : 'Explore'}
              </p>
              <a href="/" className="block hover:text-white transition-colors">
                {copy.nav.studio}
              </a>
              <a href="#collections" className="block hover:text-white transition-colors">
                {copy.nav.collections}
              </a>
              <a href="#heritage" className="block hover:text-white transition-colors">
                {lang === 'ta' ? 'பாரம்பரியம்' : 'Heritage'}
              </a>
              <a href="#custom-order" className="block hover:text-white transition-colors">
                {copy.nav.order}
              </a>
              <a href="#visit-us" className="block hover:text-white transition-colors">
                {copy.nav.visit}
              </a>
            </div>

            <div className="md:col-span-3 space-y-2 text-sm">
              <p className="text-xs font-semibold text-[#D4AF5A] mb-3">
                Policy
              </p>
              <button
                type="button"
                onClick={() => setPolicyModalOpen(true)}
                className="block text-left text-[#E8D7B8] hover:text-white underline underline-offset-4 decoration-[#D4AF5A]/60 transition-colors cursor-pointer"
              >
                Privacy &amp; Policy
              </button>
            </div>
          </div>

          <div className="pt-6 text-xs text-[#E8D7B8]/65">
            <p>© <span className="font-numeral">{new Date().getFullYear()}</span> {copy.footer.rights}</p>
          </div>
        </div>
      </footer>

      {/* Compact contact launcher; actions open only on request */}
      <div ref={quickConnectRef} className="fixed bottom-4 right-4 z-40">
        <div
          id="quick-connect-menu"
          hidden={!quickConnectOpen}
          className="absolute bottom-full right-0 mb-3 w-[min(16rem,calc(100vw-2rem))] rounded-2xl border border-[#D4AF5A]/40 bg-[#082420]/95 p-2 shadow-[0_12px_32px_rgba(6,26,23,0.32)]"
        >
          <p className="mb-1.5 px-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#E8D7B8]/75">
            {lang === 'ta' ? 'தையலகத்தைத் தொடர்பு கொள்ளுங்கள்' : 'Connect with our atelier'}
          </p>
          <a
            href={generalWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-[#F4EDE3] transition-colors hover:bg-[#123F35] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4AF5A]"
            aria-label="Open WhatsApp inbox"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-[#D4AF5A]/15 text-[#D4AF5A] transition-colors group-hover:bg-[#D4AF5A] group-hover:text-[#082420]">
              <MessageCircle className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold">
              {lang === 'ta' ? 'வாட்ஸ்அப்பில் செய்தி' : 'Message on WhatsApp'}
            </span>
          </a>
          <a
            href={STUDIO_INFO.telHref}
            className="group flex min-h-11 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-[#F4EDE3] transition-colors hover:bg-[#123F35] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D4AF5A]"
            aria-label="Call atelier on phone dial pad"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D4AF5A]/50 bg-[#D4AF5A]/15 text-[#D4AF5A] transition-colors group-hover:bg-[#D4AF5A] group-hover:text-[#082420]">
              <Phone className="h-4 w-4" strokeWidth={2.3} aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold">
              {lang === 'ta' ? 'தையலகத்தை அழைக்க' : 'Call the atelier'}
            </span>
          </a>
        </div>
        <button
          type="button"
          aria-expanded={quickConnectOpen}
          aria-controls="quick-connect-menu"
          aria-label={quickConnectOpen ? 'Close contact options' : 'Open contact options'}
          onClick={() => setQuickConnectOpen((open) => !open)}
          className={`group relative inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-white/90 shadow-[0_8px_24px_rgba(6,26,23,0.34)] ring-4 ring-[#D4AF5A]/20 transition-all duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF5A] ${
            quickConnectOpen
              ? 'bg-[#D4AF5A] text-[#082420] hover:bg-[#E2BF6E]'
              : 'bg-[#20BD5A] text-white hover:bg-[#159447]'
          }`}
        >
          {quickConnectOpen ? (
            <X className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
          ) : (
            <MessageCircle className="h-7 w-7" strokeWidth={2.4} aria-hidden="true" />
          )}
          <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-lg bg-[#082420] px-3 py-2 text-xs font-semibold text-[#F4EDE3] opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            {quickConnectOpen
              ? lang === 'ta' ? 'மூடு' : 'Close'
              : lang === 'ta' ? 'தொடர்பு கொள்ளுங்கள்' : 'Contact atelier'}
          </span>
        </button>
      </div>

      {/* Inline Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 px-4 py-2.5 rounded-lg bg-[#082420] text-[#FAF7F2] text-xs font-medium border border-[#D4AF5A]/45 shadow-lg max-w-xs"
        >
          {toastMessage}
        </div>
      )}

      {/* Comprehensive Privacy Policy & Atelier Terms Modal */}
      <PrivacyPolicyModal
        open={policyModalOpen}
        onClose={() => setPolicyModalOpen(false)}
      />
    </div>
  );
}
