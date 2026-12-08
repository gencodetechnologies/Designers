import { Language } from '../data/studioData';

interface LoomHeritageSectionProps {
  lang: Language;
}

export default function LoomHeritageSection({ lang }: LoomHeritageSectionProps) {
  return (
    <section
      id="heritage"
      aria-labelledby="heritage-heading"
      className="relative overflow-hidden section-optimize py-16 lg:py-24 bg-[#FAF7F2] border-t border-[#E4D7C5]"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Concise Editorial Content Matched to Loom Height */}
          <div className="lg:col-span-5 order-2 lg:order-1">
            <h2
              id="heritage-heading"
              className={`text-[#221519] text-balance ${
                lang === 'ta'
                  ? 'font-editorial text-3xl sm:text-4xl font-semibold leading-[1.22]'
                  : 'font-display text-4xl sm:text-[2.75rem] lg:text-[3.05rem] font-medium leading-[1.06] tracking-[-0.015em]'
              }`}
            >
              {lang === 'en' ? (
                <>
                  From classic silk loom to{' '}
                  <em className="italic font-normal text-[#15574C]">hand-guided Aari</em>
                </>
              ) : (
                <>
                  பாரம்பரிய கைத்தறி முதல்{' '}
                  <span className="text-[#15574C]">கைவினை ஆரி வரை</span>
                </>
              )}
            </h2>

            <p className="font-calligraphy text-base sm:text-lg text-[#8A6216] mt-2">
              இழை - ஒவ்வொரு பட்டு நூலிலும் வாழும் பாரம்பரியம்
            </p>

            <p className="text-sm sm:text-[15px] text-[#5A464C] mt-3 leading-[1.7]">
              {lang === 'ta'
                ? 'தமிழில் "இழை" என்பது தூய பட்டு மற்றும் தங்க சரிகையின் நுண்ணிய நூலைக் குறிக்கும். காஞ்சிபுரம் பட்டுக்கும் கோவில் பார்டருக்கும் ஏற்றவாறு ஒவ்வொரு மணமகள் ஆரி பிளவுஸும் ஊரப்பாக்கம் தையலகத்தில் கையால் வடிவமைக்கப்படுகிறது.'
                : 'In Tamil, இழை (Izhai) means the fine living filament of silk and gold zari. Each bridal blouse is patterned for its Kanchipuram silk and temple border, then finished by hand at our Urapakkam atelier.'}
            </p>

            <div className="mt-7 flex items-center gap-4">
              <a
                href="#custom-order"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#8A6216] hover:bg-[#735010] text-[#FAF7F2] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                {lang === 'ta'
                  ? 'உங்கள் புடவைக்கான பிளவுஸ் கேட்க'
                  : 'Match Your Saree & Blouse'}
              </a>
            </div>
          </div>

          {/* Right: Clean Floating Classic Weaving Machine PNG Overlay */}
          <div className="lg:col-span-7 order-1 lg:order-2 flex flex-col items-center">
            <div className="relative w-full max-w-[540px] flex items-center justify-center py-2">
              <img
                src="/src/assets/overlays/classic_weaving_machine.webp"
                alt="Classic South Indian wooden Kanchipuram silk weaving handloom with peacock emerald silk and antique gold zari shuttles"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="png-overlay relative z-10 w-full h-auto object-contain"
              />
            </div>

            {/* Minimal Editorial Spec Caption Underneath the Loom */}
            <div className="w-full max-w-[500px] mt-3 pt-3 border-t border-[#E4D7C5] flex items-baseline justify-start text-xs">
              <span className="font-display italic text-base text-[#0F3D36]">
                {lang === 'ta'
                  ? 'பாரம்பரிய காஞ்சிபுரம் பட்டு கைத்தறி'
                  : 'Classic Kanchipuram Silk Handloom'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
