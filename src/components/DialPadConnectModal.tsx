import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { buildWhatsAppUrl, Language, STUDIO_INFO, UI_COPY } from '../data/studioData';

interface DialPadConnectModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  onCopySuccess: () => void;
}

const KEYPAD_KEYS = [
  { digit: '1', letters: '' },
  { digit: '2', letters: 'ABC' },
  { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' },
  { digit: '5', letters: 'JKL' },
  { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' },
  { digit: '8', letters: 'TUV' },
  { digit: '9', letters: 'WXYZ' },
  { digit: '*', letters: '' },
  { digit: '0', letters: '+' },
  { digit: '#', letters: '' },
];

export default function DialPadConnectModal({
  open,
  onClose,
  lang,
  onCopySuccess,
}: DialPadConnectModalProps) {
  const [copied, setCopied] = useState(false);
  const copy = UI_COPY[lang];

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(STUDIO_INFO.phoneRaw);
      setCopied(true);
      onCopySuccess();
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback copy via temporary input
      const input = document.createElement('input');
      input.value = STUDIO_INFO.phoneRaw;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      onCopySuccess();
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const quickWaUrl = buildWhatsAppUrl(
    lang === 'ta'
      ? 'வணக்கம் இழை Designers! ஆரி எம்பிராய்டரி / தையல் விவரம் குறித்து பேச விரும்புகிறேன்.'
      : 'Hello இழை Designers! I would like to enquire about Aari embroidery and custom tailoring.'
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#061A17]/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialpad-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl bg-[#FAF7F2] border border-[#E4D7C5] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 pt-5 pb-4 bg-[#0F3D36] text-[#FAF7F2] flex items-start justify-between gap-4">
          <div>
            <h3 id="dialpad-modal-title" className="font-editorial text-2xl sm:text-[1.65rem] font-medium leading-tight">
              {copy.dialpad.title}
            </h3>
            <p className="text-xs text-[#E8D7B8]/85 mt-1.5 leading-relaxed">
              {copy.dialpad.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dial pad"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 p-0 text-[#E8D7B8] transition-colors hover:border-[#D4AF5A]/50 hover:bg-[#165249] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C56B] cursor-pointer"
          >
            <X className="block h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Pre-filled Phone Dialer Readout */}
        <div className="p-6">
          <div className="rounded-xl bg-[#F4EDE3] border border-[#E4D7C5] px-4 py-3.5 text-center">
            <p className="inline-flex items-baseline gap-1.5 justify-center text-sm">
              <span className="font-calligraphy text-base text-[#8A6216]">இழை</span>
              <span className="font-display italic font-medium text-[#0F3D36]">Designers</span>
            </p>
            <p className="font-editorial text-xl font-semibold text-[#221519] mt-1.5">
              {lang === 'ta' ? 'நேரடி தையலக அழைப்பு' : 'Direct Atelier Line'}
            </p>
          </div>

          {/* Visual Phone Dial Pad */}
          <div className="grid grid-cols-3 gap-2.5 my-5" aria-hidden="true">
            {KEYPAD_KEYS.map((k) => {
              return (
                <div
                  key={k.digit}
                  className="py-2 rounded-xl border text-center bg-[#FAF7F2] border-[#E4D7C5] text-[#221519]"
                >
                  <div className="font-numeral text-lg font-semibold leading-none">{k.digit}</div>
                  <div className="text-[10px] tracking-widest mt-0.5 text-[#8A6216] min-h-[12px]">
                    {k.letters}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Direct Dialer + Copy + WhatsApp Actions */}
          <div className="flex flex-col gap-2.5">
            <a
              href={STUDIO_INFO.telHref}
              className="w-full inline-flex items-center justify-center px-4 py-3 rounded-xl bg-[#8A6216] hover:bg-[#735010] text-[#FAF7F2] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>{copy.dialpad.callNow}</span>
            </a>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl bg-[#F4EDE3] hover:bg-[#EAE0D0] text-[#221519] text-xs font-semibold border border-[#E4D7C5] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{copied ? copy.dialpad.copied : copy.dialpad.copyNumber}</span>
              </button>

              <a
                href={quickWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-3 py-2.5 rounded-xl bg-[#0F3D36] hover:bg-[#165249] text-[#FAF7F2] text-xs font-semibold border border-[#D4AF5A]/40 transition-colors whitespace-nowrap"
              >
                <span>{copy.quickBar.whatsapp}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
