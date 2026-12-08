import React, { useMemo, useState } from 'react';
import {
  buildWhatsAppUrl,
  Language,
  MESSAGE_STARTERS,
  SilkShadeId,
  STUDIO_INFO,
  UI_COPY,
} from '../data/studioData';

interface CustomOrderBuilderProps {
  lang: Language;
  defaultSilkShade?: SilkShadeId;
}

export default function CustomOrderBuilder({ lang }: CustomOrderBuilderProps) {
  const [activeStarterId, setActiveStarterId] = useState<string | null>(null);
  const [customMessage, setCustomMessage] = useState('');
  const [clientName, setClientName] = useState('');
  const [eventDate, setEventDate] = useState('');

  const copy = UI_COPY[lang];

  const renderStepLabel = (text: string) => {
    const match = text.match(/^(\d{2}\.)\s*(.*)$/);
    if (!match) return text;
    return (
      <span className="inline-flex items-baseline gap-1.5">
        <span className="font-numeral text-sm font-semibold tracking-[0.08em] text-[#8A6216]">
          {match[1]}
        </span>
        <span>{match[2]}</span>
      </span>
    );
  };

  const handleApplyStarter = (starterId: string, templateText: string) => {
    setActiveStarterId(starterId);
    setCustomMessage(templateText);
  };

  const formattedMessage = useMemo(() => {
    const trimmedMsg = customMessage.trim();
    const trimmedName = clientName.trim();

    if (lang === 'ta') {
      const greeting = trimmedName
        ? `வணக்கம் இழை Designers! நான் ${trimmedName}.`
        : `வணக்கம் இழை Designers!`;
      const body =
        trimmedMsg ||
        'ஆரி எம்பிராய்டரி பிளவுஸ் அல்லது பிரத்யேக தையல் சேவை குறித்து விவரம் அறிய விரும்புகிறேன்.';
      const lines = [
        greeting,
        '',
        body,
        eventDate ? `\n• நிகழ்வு / தேவையான தேதி: ${eventDate}` : null,
      ];
      return lines.filter((line) => line !== null).join('\n');
    }

    const greeting = trimmedName
      ? `Hello இழை Designers! I am ${trimmedName}.`
      : `Hello இழை Designers!`;
    const body =
      trimmedMsg ||
      'I would like to enquire about custom Aari embroidery and tailoring services. Please share consultation and fitting availability.';
    const lines = [
      greeting,
      '',
      body,
      eventDate ? `\n• Event / Needed Date: ${eventDate}` : null,
    ];
    return lines.filter((line) => line !== null).join('\n');
  }, [lang, clientName, customMessage, eventDate]);

  const whatsappUrl = buildWhatsAppUrl(formattedMessage);

  return (
    <section
      id="custom-order"
      aria-labelledby="custom-order-heading"
      className="relative overflow-clip section-optimize py-20 lg:py-28 bg-[#F4EDE3] border-t border-[#E4D7C5]"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2
            id="custom-order-heading"
            className={`text-[#221519] text-balance ${
              lang === 'ta'
                ? 'font-editorial text-3xl sm:text-4xl font-semibold leading-[1.24]'
                : 'font-display text-4xl sm:text-[2.85rem] lg:text-[3.2rem] font-medium leading-[1.08] tracking-[-0.01em]'
            }`}
          >
            {lang === 'en' ? (
              <>
                Write your custom bridal or{' '}
                <em className="italic font-normal text-[#15574C]">tailoring message</em>
              </>
            ) : (
              <>
                உங்கள் பிரத்யேக ஆரி அல்லது{' '}
                <span className="text-[#15574C]">தையல் செய்தியை எழுதுங்கள்</span>
              </>
            )}
          </h2>
          <p className="text-[15.5px] text-[#6B575D] mt-3 leading-[1.7]">{copy.order.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Personal Custom Message Composer */}
          <div className="lg:col-span-7 bg-[#FAF7F2] rounded-2xl border border-[#E4D7C5] p-6 sm:p-8 space-y-6">
            {/* 01. Optional Quick Starters (fills editable text into the message box) */}
            <div>
              <div className="flex items-center justify-between gap-3 mb-3">
                <label className="block text-sm font-semibold text-[#221519]">
                  {renderStepLabel(copy.order.startersLabel)}
                </label>
                {customMessage.trim().length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomMessage('');
                      setActiveStarterId(null);
                    }}
                    className="text-xs font-medium text-[#8A6216] hover:text-[#0F3D36] underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    {copy.order.clearBtn}
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {MESSAGE_STARTERS.map((starter) => {
                  const active = activeStarterId === starter.id;
                  const templateText = lang === 'ta' ? starter.templateTa : starter.templateEn;
                  return (
                    <button
                      key={starter.id}
                      type="button"
                      onClick={() => handleApplyStarter(starter.id, templateText)}
                      className={`px-4 py-2.5 text-left text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#8A6216] text-[#FAF7F2] border-[#8A6216] shadow-sm'
                          : 'bg-[#F8F2E7] text-[#221519] border-[#DEC9A6] hover:bg-[#F1E4CD] hover:border-[#B88A2E]'
                      }`}
                    >
                      <span>{lang === 'ta' ? starter.labelTa : starter.labelEn}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 02. Free-form Custom Message Textarea */}
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <label htmlFor="custom-enquiry-message" className="block text-sm font-semibold text-[#221519]">
                  {renderStepLabel(copy.order.messageLabel)}
                </label>
                <span className="font-numeral text-[11px] font-medium text-[#8A6216] tracking-[0.06em]">
                  {customMessage.length} / 600
                </span>
              </div>
              <textarea
                id="custom-enquiry-message"
                rows={6}
                maxLength={600}
                value={customMessage}
                onChange={(e) => {
                  setCustomMessage(e.target.value);
                  if (activeStarterId) setActiveStarterId(null);
                }}
                placeholder={copy.order.messagePlaceholder}
                className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#D9C4A1] text-sm text-[#221519] placeholder:text-[#8E7C81] leading-relaxed focus:outline-none focus:border-[#9A7020] focus:ring-2 focus:ring-[#D4AF5A]/25 resize-y"
              />
            </div>

            {/* 03 & 04. Optional Name + Event Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label htmlFor="order-name" className="block text-sm font-semibold text-[#221519] mb-2">
                  {renderStepLabel(copy.order.nameLabel)}
                </label>
                <input
                  id="order-name"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder={copy.order.namePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#D9C4A1] text-sm text-[#221519] placeholder:text-[#8E7C81] focus:outline-none focus:border-[#9A7020]"
                />
              </div>
              <div>
                <label htmlFor="order-date" className="block text-sm font-semibold text-[#221519] mb-2">
                  {renderStepLabel(copy.order.dateLabel)}
                </label>
                <input
                  id="order-date"
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF7F2] border border-[#D9C4A1] text-sm text-[#221519] font-numeral tabular-nums focus:outline-none focus:border-[#9A7020]"
                />
              </div>
            </div>
          </div>

          {/* Right: Live Custom WhatsApp Preview & Direct Launch */}
          <div className="relative overflow-hidden lg:col-span-5 bg-[#0F3D36] text-[#FAF7F2] rounded-2xl border border-[#D4AF5A]/35 p-6 sm:p-8 lg:sticky lg:top-24">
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
              className="png-overlay-dark pointer-events-none absolute -right-10 -top-10 z-0 w-48 rotate-90 opacity-25"
            />
            <div className="relative z-10 flex items-center justify-between gap-2 pb-4 border-b border-[#D4AF5A]/25">
              <p className="font-editorial text-xl font-medium text-[#F5E6C8]">
                {copy.order.previewTitle}
              </p>
              <span className="text-[11px] font-medium tracking-[0.08em] text-[#D4AF5A]">
                {lang === 'ta' ? 'நேரடி இன்பாக்ஸ்' : 'Direct Inbox'}
              </span>
            </div>

            <pre className="relative z-10 mt-5 p-4 rounded-xl bg-[#082420] border border-[#D4AF5A]/25 text-xs sm:text-[13px] text-[#F4EDE3]/95 whitespace-pre-wrap font-body leading-relaxed min-h-[140px]">
              {formattedMessage}
            </pre>

            <div className="relative z-10 mt-6 flex flex-col gap-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#D4AF5A] hover:bg-[#E2BF6E] text-[#071F1B] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <span>{copy.order.sendBtn}</span>
              </a>

              <a
                href={STUDIO_INFO.telHref}
                className="w-full inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#082420]/70 hover:bg-[#165249] text-[#F5E6C8] text-sm font-semibold border border-[#D4AF5A]/45 transition-colors whitespace-nowrap"
              >
                <span>{copy.order.callAlt}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
