import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import {
  buildWhatsAppUrl,
  GALLERY_ITEMS,
  GalleryItem,
  Language,
  STUDIO_INFO,
  UI_COPY,
} from '../data/studioData';

interface DesignGalleryProps {
  lang: Language;
}

function ResilientImage({ src, alt, title }: { src: string; alt: string; title: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0F3D36] via-[#165249] to-[#082420] flex flex-col items-center justify-center p-6 text-center text-[#F4EDE3]">
        <p className="font-display text-lg font-semibold text-balance">{title}</p>
        <p className="text-xs text-[#E8D7B8]/70 mt-1">{STUDIO_INFO.brandTamil}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
    />
  );
}

export default function DesignGallery({ lang }: DesignGalleryProps) {
  const [selectedItem, setSelectedItem] = useState<GalleryItem | null>(null);
  const copy = UI_COPY[lang];

  useEffect(() => {
    if (!selectedItem) return;
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selectedItem]);

  const buildDesignEnquiryUrl = (item: GalleryItem) => {
    const msg =
      lang === 'ta'
        ? `வணக்கம் இழை Designers! "${item.titleTa}" (${item.subtitleTa}) வடிவமைப்பு குறித்த விலை மற்றும் கால அளவு விவரம் அறிய விரும்புகிறேன்.`
        : `Hello இழை Designers! I would like to enquire about "${item.titleEn}" (${item.subtitleEn}) - pricing, customization, and turnaround time.`;
    return buildWhatsAppUrl(msg);
  };

  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="relative overflow-hidden section-optimize py-20 lg:py-28 border-t border-[#E4D7C5]"
    >
      {/* Unique Collections PNG Overlay: Handcrafted Emerald & Gold Zardosi Peacock Brooch */}
      <img
        src="/src/assets/overlays/peacock_zardosi_motif.webp"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        className="png-overlay hidden md:block absolute top-6 right-8 xl:right-14 w-20 md:w-24 lg:w-28 xl:w-40 opacity-80 rotate-6 z-0"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">

        {/* Section Header */}
        <div className="max-w-2xl mb-12 md:pr-24 lg:pr-0">
          <h2
            id="collections-heading"
            className={`text-[#221519] text-balance ${
              lang === 'ta'
                ? 'font-editorial text-3xl sm:text-4xl font-semibold leading-[1.24]'
                : 'font-display text-4xl sm:text-[2.85rem] lg:text-[3.2rem] font-medium leading-[1.08] tracking-[-0.01em]'
            }`}
          >
            {lang === 'en' ? (
              <>
                Bridal Aari, tailoring, and{' '}
                <em className="italic font-normal text-[#15574C]">saree craft</em>
              </>
            ) : (
              <>
                மணமகள் ஆரி, தையல் மற்றும்{' '}
                <span className="text-[#15574C]">புடவை கலை</span>
              </>
            )}
          </h2>
          <p id="collections-description" className="text-[15.5px] text-[#6B575D] mt-3 leading-[1.7]">
            {copy.gallery.description}
          </p>
        </div>

        {/* Uniform 4:3 Editorial Card Grid (All Works) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {GALLERY_ITEMS.map((item) => {
            const title = lang === 'ta' ? item.titleTa : item.titleEn;
            const subtitle = lang === 'ta' ? item.subtitleTa : item.subtitleEn;
            const turnaround = lang === 'ta' ? item.turnaroundTa : item.turnaroundEn;
            const description = lang === 'ta' ? item.descriptionTa : item.descriptionEn;

            return (
              <article
                key={item.id}
                className="group flex flex-col bg-[#FAF7F2] border border-[#E4D7C5] rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#B88A2E]/60"
              >
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="text-left focus-visible:outline-2 focus-visible:outline-[#B88A2E] cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFE6D8]">
                    <ResilientImage
                      src={item.image}
                      alt={`${title} - ${subtitle}. ${description}`}
                      title={title}
                    />
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B575D]">
                      <span className="truncate">{subtitle}</span>
                      <span className="whitespace-nowrap shrink-0 text-[#8A6216] font-semibold font-numeral text-xs">
                        {turnaround}
                      </span>
                    </div>
                    <h3
                      className={`font-editorial font-semibold text-[#221519] mt-2 leading-snug group-hover:text-[#15574C] transition-colors ${
                        lang === 'ta' ? 'text-[1.2rem]' : 'text-[1.45rem]'
                      }`}
                    >
                      {title}
                    </h3>
                    <p className="text-sm text-[#6B575D] mt-2 line-clamp-2 leading-relaxed">
                      {description}
                    </p>
                    <div
                      className={`mt-4 pt-3.5 border-t border-[#EAE0D0] flex items-center justify-between text-xs font-semibold text-[#0F3D36] group-hover:text-[#8A6216] transition-colors ${
                        lang === 'en' ? 'tracking-[0.06em]' : 'tracking-normal'
                      }`}
                    >
                      <span>{copy.gallery.viewDetails}</span>
                    </div>
                  </div>
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* Accessible Detail Modal */}
      {selectedItem && createPortal(
        <div
          className="fixed left-0 top-0 z-[9999] h-[100dvh] w-[100vw] grid place-items-center overflow-y-auto p-3 sm:p-6 bg-[#061A17]/75"
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-modal-title"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="relative my-auto w-full max-w-3xl h-[calc(100dvh-1.5rem)] sm:h-[min(520px,calc(100dvh-3rem))] rounded-2xl bg-[#FAF7F2] border border-[#E4D7C5] shadow-2xl overflow-y-auto sm:overflow-hidden grid grid-cols-1 md:grid-cols-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              aria-label="Close design details"
              className="absolute right-3 top-3 z-20 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E4D7C5] bg-[#FAF7F2]/95 p-0 text-[#5A464C] shadow-sm transition-colors hover:border-[#B88A2E]/60 hover:text-[#221519] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88A2E] cursor-pointer"
            >
              <X className="block h-5 w-5" aria-hidden="true" />
            </button>

            <div className="aspect-[4/3] md:aspect-auto md:h-full bg-[#EFE6D8]">
              <ResilientImage
                src={selectedItem.image}
                alt={lang === 'ta' ? selectedItem.titleTa : selectedItem.titleEn}
                title={lang === 'ta' ? selectedItem.titleTa : selectedItem.titleEn}
              />
            </div>

            <div className="p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <p className="text-xs font-medium text-[#8A6216]">
                    {lang === 'ta' ? selectedItem.subtitleTa : selectedItem.subtitleEn}
                  </p>
                  <span className="h-9 w-9 shrink-0" aria-hidden="true" />
                </div>

                <h3
                  id="gallery-modal-title"
                  className={`font-editorial font-semibold text-[#221519] mt-2 leading-[1.14] ${
                    lang === 'ta' ? 'text-2xl sm:text-[1.75rem]' : 'text-3xl sm:text-[2.15rem]'
                  }`}
                >
                  {lang === 'ta' ? selectedItem.titleTa : selectedItem.titleEn}
                </h3>

                <p className="text-sm text-[#5A464C] mt-3 leading-relaxed">
                  {lang === 'ta' ? selectedItem.descriptionTa : selectedItem.descriptionEn}
                </p>

                <dl className="mt-5 pt-4 border-t border-[#E4D7C5] space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[#6B575D]">{copy.gallery.silkLabel}</dt>
                    <dd className="font-medium text-[#221519]">
                      {lang === 'ta' ? selectedItem.silkToneTa : selectedItem.silkToneEn}
                    </dd>
                  </div>
                  <div className="pt-1">
                    <dt className="text-xs text-[#6B575D] mb-1">{copy.gallery.techniquesLabel}</dt>
                    <dd className="text-xs font-medium text-[#0F3D36]">
                      {(lang === 'ta' ? selectedItem.techniquesTa : selectedItem.techniquesEn).join(' · ')}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E4D7C5] flex flex-col gap-2.5">
                <a
                  href={buildDesignEnquiryUrl(selectedItem)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#8A6216] hover:bg-[#735010] text-[#FAF7F2] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  <span>{copy.gallery.enquireWhatsapp}</span>
                </a>
                <a
                  href={STUDIO_INFO.telHref}
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#F4EDE3] hover:bg-[#EAE0D0] text-[#0F3D36] text-sm font-semibold border border-[#D4AF5A]/55 transition-colors whitespace-nowrap"
                >
                  <span>{copy.gallery.callAboutDesign}</span>
                </a>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </section>
  );
}
