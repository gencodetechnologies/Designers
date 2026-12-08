import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { STUDIO_INFO } from '../data/studioData';

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export default function PrivacyPolicyModal({ open, onClose }: PrivacyPolicyModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }

      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        e.preventDefault();
      } else if (e.shiftKey && document.activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
      } else if (!e.shiftKey && document.activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#061A17]/75 p-3 backdrop-blur-[3px] sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="my-auto flex max-h-[min(90dvh,820px)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E4D7C5] bg-[#FAF7F2] shadow-[0_28px_90px_rgba(0,0,0,0.3)] outline-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="shrink-0 border-b border-[#D4AF5A]/25 bg-[#0F3D36] px-5 py-5 text-[#FAF7F2] sm:px-8 sm:py-6">
          <div className="flex items-start justify-between gap-5">
            <div>
              <h2
                id="privacy-policy-modal-title"
                className="font-display text-2xl font-medium leading-tight sm:text-3xl"
              >
                Privacy <em className="italic font-normal text-[#E8C56B]">&amp; atelier policy</em>
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#E8D7B8]/80">
                {STUDIO_INFO.brandTamil} - {STUDIO_INFO.subtitleEn} · Urapakkam, Chennai 603210
              </p>
            </div>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close privacy policy"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#E8D7B8] transition-colors hover:border-[#D4AF5A]/50 hover:bg-[#165249] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C56B]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Unified Scrollable Policy Document */}
        <div className="overflow-y-auto overscroll-contain px-5 py-5 text-sm leading-7 text-[#4E4245] sm:px-8 sm:py-7">
          <div className="mb-7 rounded-xl border border-[#D9C8AA] border-l-4 border-l-[#B88A2E] bg-[#F4EDE3] p-4 sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F3D36]">
              Our privacy commitment
            </p>
            <p className="mt-2 text-sm leading-6 text-[#34282B]">
              {STUDIO_INFO.brandTamil} is a women-owned bespoke tailoring and Aari embroidery
              atelier. We operate a strict <strong>zero-tracking website</strong> - we do not deploy
              advertising pixels, behavioral profiling cookies, or third-party data brokers, and we
              never sell, rent, or trade client personal information.
            </p>
          </div>

          <div className="mx-auto max-w-3xl space-y-7">
          <section className="border-t border-[#E4D7C5] pt-5">
            <h3 className="font-editorial text-lg font-semibold leading-snug text-[#0F3D36] sm:text-xl">
              Browser-Local Custom Message Composer
            </h3>
            <p className="mt-2">
              Details you enter in the Custom Message section (your name, custom enquiry text, or
              event date) remain strictly inside your own browser memory and are not stored on any
              remote server. Information is shared only when you voluntarily choose to send your
              message via WhatsApp.
            </p>
          </section>

          <section className="border-t border-[#E4D7C5] pt-5">
            <h3 className="font-editorial text-lg font-semibold leading-snug text-[#0F3D36] sm:text-xl">
              Measurement &amp; Bridal Photo Confidentiality
            </h3>
            <p className="mt-2">
              Personal garment measurements, fitting notes, contact details, and saree or blouse
              reference images shared in person or over WhatsApp are used exclusively for pattern
              drafting, embroidery alignment, stitching, and scheduling atelier fittings. Access is
              restricted to our women-led atelier team, and we never photograph or publish a
              client&apos;s face or finished bridal garments without explicit prior consent.
            </p>
          </section>

          <section className="border-t border-[#E4D7C5] pt-5">
            <h3 className="font-editorial text-lg font-semibold leading-snug text-[#0F3D36] sm:text-xl">
              Bespoke Aari Orders, Silk Fabric Care &amp; Alterations
            </h3>
            <p className="mt-2">
              Every bridal blouse, festive salwar, and zari motif at {STUDIO_INFO.brandTamil} is
              individually traced and hand-worked to your measurements. Client-supplied Kanchipuram
              silk sarees and fabrics are inspected together at drop-off and handled with utmost
              care. Because handcrafted Aari work is customized to individual cuts, design changes
              or cancellations cannot be accepted once framing or cutting has commenced.
            </p>
          </section>

          <section className="border-t border-[#E4D7C5] pt-5">
            <h3 className="font-editorial text-lg font-semibold leading-snug text-[#0F3D36] sm:text-xl">
              Client Data Rights (DPDP Act, 2023)
            </h3>
            <p className="mt-2">
              In alignment with India&apos;s Digital Personal Data Protection Act, 2023, you may
              request at any time to review, correct, or permanently delete your stored tailoring
              measurements or WhatsApp reference photos. Confirmed deletion requests are completed
              promptly within{' '}
              <span className="font-numeral font-semibold text-[#0F3D36]">7</span> business days.
            </p>
          </section>

          <section className="border-t border-[#E4D7C5] pt-5">
            <h3 className="font-editorial text-lg font-semibold leading-snug text-[#0F3D36] sm:text-xl">
              Third-Party Connections &amp; Design Copyright
            </h3>
            <p className="mt-2">
              When you tap WhatsApp or interact with the embedded Urapakkam atelier map, your device
              connects directly to Meta Platforms (WhatsApp) or Google Maps Platform under their
              respective privacy policies. All original Aari photography, custom motif drafts, and
              3D visuals on this site belong to {STUDIO_INFO.brandTamil}.
            </p>
          </section>

          <div className="rounded-xl border border-[#E4D7C5] bg-white/70 p-4 sm:p-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0F3D36]">
              Atelier &amp; Privacy Contact
            </p>
            <p className="mt-1.5 text-sm text-[#221519]">
              <strong>{STUDIO_INFO.brandTamil}</strong> - {STUDIO_INFO.subtitleEn}
            </p>
            <p className="text-xs text-[#5A464C] mt-1 leading-relaxed">
              {STUDIO_INFO.addressFullEn}
            </p>
          </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="shrink-0 border-t border-[#E4D7C5] bg-[#F4EDE3] px-5 py-3.5 sm:px-8">
          <p className="text-[10px] leading-relaxed text-[#6B575D] sm:text-xs">
            Privacy-first atelier · DPDP Act, 2023
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
}
