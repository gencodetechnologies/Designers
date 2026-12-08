import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
} from '@vis.gl/react-google-maps';
import { Language, STUDIO_INFO, UI_COPY } from '../data/studioData';

interface StudioMapProps {
  lang: Language;
  quotaExceeded: boolean;
}

interface LatLngLiteral {
  lat: number;
  lng: number;
}

const STUDIO_LOCATION: LatLngLiteral = {
  lat: 12.8579581,
  lng: 80.0770417,
};

function StudioMapInner({ lang }: { lang: Language }) {
  const [infoOpen, setInfoOpen] = useState(true);
  const copy = UI_COPY[lang];

  return (
    <>
      <AdvancedMarker
        position={STUDIO_LOCATION}
        title={STUDIO_INFO.brandTamil}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin background="#0F3D36" borderColor="#D4AF5A" glyphColor="#FAF7F2" scale={1.2} />
      </AdvancedMarker>

      {infoOpen && (
        <InfoWindow position={STUDIO_LOCATION} onCloseClick={() => setInfoOpen(false)}>
          <div className="studio-map-infowindow max-w-[240px] p-1 text-[#221519] font-body">
            <p className="font-semibold text-sm text-[#0F3D36]">
              {STUDIO_INFO.brandTamil}
            </p>
            <p className="text-xs text-[#6B575D] mt-0.5 leading-relaxed">
              {STUDIO_INFO.addressFullEn}
            </p>
            <a
              href={STUDIO_INFO.mapsShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center text-xs font-semibold text-[#8A6216] hover:text-[#0F3D36] underline"
            >
              <span>{copy.visit.directionsBtn}</span>
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export default function StudioMap({ lang, quotaExceeded }: StudioMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const copy = UI_COPY[lang];
  const [shouldLoadMap, setShouldLoadMap] = useState(false);
  const hostRef = React.useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = hostRef.current;
    if (!node || shouldLoadMap) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadMap(true);
          observer.disconnect();
        }
      },
      { rootMargin: '320px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldLoadMap]);

  if (!apiKey || quotaExceeded) {
    return (
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden border border-[#D4AF5A]/30 bg-[#0F3D36]">
        <div className="min-h-[420px] text-[#FAF7F2] p-8 flex flex-col justify-between">
          <div>
            <h3 className="mt-3 inline-flex items-baseline gap-2">
              <span className="font-calligraphy text-3xl sm:text-4xl text-[#D4AF5A] leading-none">
                இழை
              </span>
              <span className="font-display italic font-medium text-2xl sm:text-3xl text-[#FAF7F2] leading-none">
                Designers
              </span>
            </h3>
            <p className="text-sm text-[#F3E5C8]/85 mt-3 leading-relaxed max-w-md">
              {lang === 'ta' ? STUDIO_INFO.addressFullTa : STUDIO_INFO.addressFullEn}
            </p>
            <div className="mt-6 border-t border-[#D4AF5A]/20 pt-5">
              <p className="text-xs font-semibold text-[#E8D7B8]/80">
                {copy.visit.hoursLabel}
              </p>
              <p className="text-sm font-semibold text-[#F5E6C8] mt-1 font-numeral tabular-nums">
                {lang === 'ta' ? STUDIO_INFO.hoursTa : STUDIO_INFO.hoursEn}
              </p>
              <p className="text-xs text-[#E8D7B8]/75 mt-1 leading-relaxed">
                {lang === 'ta' ? STUDIO_INFO.hoursNoteTa : STUDIO_INFO.hoursNoteEn}
              </p>
            </div>
          </div>
          <div className="pt-6 border-t border-[#D4AF5A]/20">
            <a
              href={STUDIO_INFO.mapsShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#D4AF5A] hover:bg-[#E2BF6E] text-[#082420] text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span>{copy.visit.directionsBtn}</span>
            </a>
          </div>
        </div>

        <div className="h-[420px] lg:min-h-[420px] bg-[#F4EDE3] border-t lg:border-t-0 lg:border-l border-[#D4AF5A]/30">
          <iframe
            title={lang === 'ta' ? 'இழை Designers இருப்பிடம்' : 'Izhai Designers location'}
            src="https://www.google.com/maps?cid=9393501827356082854&output=embed"
            width="100%"
            height="100%"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="block border-0"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className="w-full h-[420px] rounded-2xl overflow-hidden border border-[#E4D7C5] bg-[#F4EDE3]"
    >
      {shouldLoadMap ? (
        <APIProvider
          apiKey={apiKey}
          libraries={['marker']}
          language={lang === 'ta' ? 'ta' : 'en'}
          region="IN"
        >
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={STUDIO_LOCATION}
            defaultZoom={17}
            gestureHandling="cooperative"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            style={{ width: '100%', height: '100%' }}
          >
            <StudioMapInner lang={lang} />
          </GoogleMap>
        </APIProvider>
      ) : (
        <div className="w-full h-full flex items-center justify-center text-sm text-[#6B575D]">
          <span>{STUDIO_INFO.cityLine}</span>
        </div>
      )}
    </div>
  );
}
