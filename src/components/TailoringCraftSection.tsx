import { Language } from '../data/studioData';

interface TailoringCraftSectionProps {
  lang: Language;
}

export default function TailoringCraftSection({ lang }: TailoringCraftSectionProps) {
  return (
    <section
      id="tailoring-craft"
      aria-labelledby="tailoring-craft-heading"
      className="relative overflow-hidden section-optimize py-16 lg:py-24 bg-[#FAF7F2] border-t border-[#E4D7C5]"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Clean Floating Classic Old Indian Steel Scissors PNG Overlay */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="relative w-full max-w-[540px] flex items-center justify-center py-2">
              <img
                src="/src/assets/overlays/classic_indian_scissors_open.webp"
                alt="Single opened pair of classic Indian forged steel tailor shears with polished brass pivot screw"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="png-overlay relative z-10 w-full h-auto object-contain -scale-x-100"
              />
            </div>

            {/* Minimal Editorial Caption Underneath the Shears */}
            <div className="w-full max-w-[500px] mt-3 pt-3 border-t border-[#E4D7C5] flex items-baseline justify-end text-xs">
              <span className="font-display italic text-base text-[#0F3D36]">
                {lang === 'ta'
                  ? 'பாரம்பரிய இந்திய எஃகு தையல் கத்திரி'
                  : 'Classic Forged Indian Tailoring Shears'}
              </span>
            </div>
          </div>

          {/* Right: Concise Height-Matched Editorial Content */}
          <div className="lg:col-span-5">
            <h2
              id="tailoring-craft-heading"
              className={`text-[#221519] text-balance ${
                lang === 'ta'
                  ? 'font-editorial text-3xl sm:text-4xl font-semibold leading-[1.22]'
                  : 'font-display text-4xl sm:text-[2.75rem] lg:text-[3.05rem] font-medium leading-[1.06] tracking-[-0.015em]'
              }`}
            >
              {lang === 'en' ? (
                <>
                  Master-cut silhouettes for{' '}
                  <em className="italic font-normal text-[#15574C]">second-skin fit</em>
                </>
              ) : (
                <>
                  உடலமைப்பிற்கு ஏற்ற{' '}
                  <span className="text-[#15574C]">துல்லிய வெட்டு &amp; தையல்</span>
                </>
              )}
            </h2>

            <p className="font-calligraphy text-base sm:text-lg text-[#8A6216] mt-2">
              நுணுக்கமான வெட்டில் பிறக்கும் நேர்த்தியான ஆடை
            </p>

            <p className="text-sm sm:text-[15px] text-[#5A464C] mt-3 leading-[1.7]">
              {lang === 'ta'
                ? 'ஆரி வேலைப்பாடு தொடங்கும் முன்பே, மணமகள் பிளவுஸ் மற்றும் சல்வாரின் நேர்த்தி துல்லியமான வெட்டில் தீர்மானிக்கப்படுகிறது. ஊரப்பாக்கம் தையலகத்தில் பாரம்பரிய எஃகு கத்திரிகளால் பட்டுத் துணி உங்கள் அளவிற்கு ஏற்ப கையால் வெட்டித் தைக்கப்படுகிறது.'
                : 'Before a single zari thread meets the needle, the grace of a bridal blouse or designer salwar is decided on the cutting table. Our Urapakkam atelier hand-drafts and cuts each silk panel along the true grain for custom ladies blouse and salwar tailoring.'}
            </p>

            <div className="mt-7 flex items-center gap-4">
              <a
                href="#custom-order"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#8A6216] hover:bg-[#735010] text-[#FAF7F2] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                {lang === 'ta'
                  ? 'தனிப்பட்ட அளவு தையலுக்கு கேட்க'
                  : 'Book a Custom Fitting'}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
