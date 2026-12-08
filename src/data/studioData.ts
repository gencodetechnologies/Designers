export type Language = 'en' | 'ta';

export type SilkShadeId = 'burgundy' | 'emerald' | 'rani' | 'indigo' | 'ivory';
export type MotifPatternId = 'lotus' | 'peacock' | 'floral';
export type CameraPresetId = 'hero' | 'macro' | 'top';
export type AtelierModeId = 'hoop' | 'saree';
export type GalleryCategoryId = 'all' | 'bridal' | 'festive' | 'tailoring' | 'detailing';

export const STUDIO_INFO = {
  brandTamil: 'இழை Designers',
  brandEnglish: 'Izhai Designers',
  subtitleEn: 'Aari Embroidery Works & Custom Tailoring',
  subtitleTa: 'ஆரி எம்பிராய்டரி & பிரத்யேக தையலகம்',
  womenOwnedEn: 'Women-Owned Atelier',
  womenOwnedTa: 'பெண்கள் நடத்தும் தையலகம்',
  phoneRaw: '9159816326',
  phoneDisplay: '91598 16326',
  phoneIntlDisplay: '+91 91598 16326',
  telHref: 'tel:+919159816326',
  whatsappNumber: '919159816326',
  mapsShareUrl: 'https://maps.app.goo.gl/UChoRP8igLXLgr1Z8?g_st=iw',
  addressLine1: 'No. 2, Lakshmi Avenue, 4th Cross Street',
  addressLine2: 'Periyar Nagar Main Road (Near Shivan Temple)',
  cityLine: 'Urapakkam, Chennai, Tamil Nadu 603210',
  addressFullEn:
    'No. 2, Lakshmi Avenue, 4th Cross Street, Periyar Nagar Main Road, Near Shivan Temple, Urapakkam, Chennai, Tamil Nadu 603210',
  addressFullTa:
    'எண் 2, லக்ஷ்மி அவென்யூ, 4வது குறுக்குத் தெரு, பெரியார் நகர் மெயின் ரோடு (சிவன் கோவில் அருகில்), ஊரப்பாக்கம், சென்னை – 603210',
  hoursEn: 'Mon – Sun · 9:30 AM – 10:00 PM',
  hoursTa: 'திங்கள் – ஞாயிறு · காலை 9:30 – இரவு 10:00',
  hoursNoteEn: 'Call ahead for bridal consultations and fitting appointments.',
  hoursNoteTa: 'மணமகள் ஆலோசனை மற்றும் அளவு எடுக்க முன் அழைப்பு பரிந்துரைக்கப்படுகிறது.',
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STUDIO_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export interface SilkShadeOption {
  id: SilkShadeId;
  nameEn: string;
  nameTa: string;
  hex: string;
  sheenHex: string;
  accentHex: string;
}

export const SILK_SHADES: SilkShadeOption[] = [
  {
    id: 'burgundy',
    nameEn: 'Kanchipuram Burgundy',
    nameTa: 'காஞ்சிபுரம் மெரூன்',
    hex: '#4A0E1C',
    sheenHex: '#8E2942',
    accentHex: '#D8B154',
  },
  {
    id: 'emerald',
    nameEn: 'Temple Emerald',
    nameTa: 'மரகதப் பச்சை',
    hex: '#0D4A36',
    sheenHex: '#1F7A5B',
    accentHex: '#E0BA5E',
  },
  {
    id: 'rani',
    nameEn: 'Bridal Rani Pink',
    nameTa: 'மணமகள் ராணி பிங்க்',
    hex: '#7A1542',
    sheenHex: '#B8336A',
    accentHex: '#E3BF65',
  },
  {
    id: 'indigo',
    nameEn: 'Midnight Indigo',
    nameTa: 'மயில் நீலம்',
    hex: '#13254A',
    sheenHex: '#2A4A85',
    accentHex: '#DFBA5D',
  },
  {
    id: 'ivory',
    nameEn: 'Peacock Blue Silk',
    nameTa: 'மயில் நீல பட்டு',
    hex: '#235B7A',
    sheenHex: '#4A89A4',
    accentHex: '#E4BD63',
  },
];

export interface MotifOption {
  id: MotifPatternId;
  nameEn: string;
  nameTa: string;
  craftNoteEn: string;
  craftNoteTa: string;
}

export const MOTIF_PATTERNS: MotifOption[] = [
  {
    id: 'lotus',
    nameEn: 'Lotus Mandala',
    nameTa: 'தாமரை மண்டலம்',
    craftNoteEn: 'Double-strand antique zari with ivory pearl edging',
    craftNoteTa: 'தங்க சரிகை மற்றும் முத்து அலங்காரம்',
  },
  {
    id: 'peacock',
    nameEn: 'Temple Peacock',
    nameTa: 'கோவில் மயில்',
    craftNoteEn: 'Raised zari feather plumes with kundan teardrop centers',
    craftNoteTa: 'மயில் தோகை சரிகை மற்றும் குந்தன் கல் வேலைப்பாடு',
  },
  {
    id: 'floral',
    nameEn: 'Kasu Floral',
    nameTa: 'காசு பூ வேலைப்பாடு',
    craftNoteEn: 'Traditional coin border paired with fine French-knot vines',
    craftNoteTa: 'பாரம்பரிய காசு மாலை மற்றும் மலர் கொடி வடிவமைப்பு',
  },
];

export interface GalleryItem {
  id: string;
  category: Exclude<GalleryCategoryId, 'all'>;
  image: string;
  titleEn: string;
  titleTa: string;
  subtitleEn: string;
  subtitleTa: string;
  techniquesEn: string[];
  techniquesTa: string[];
  turnaroundEn: string;
  turnaroundTa: string;
  descriptionEn: string;
  descriptionTa: string;
  silkToneEn: string;
  silkToneTa: string;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'royal-lotus-bridal',
    category: 'bridal',
    image: '/src/assets/images/bridal_crimson_aari_1796145589693.webp',
    titleEn: 'Royal Blue Floral Zari Aari Blouse',
    titleTa: 'அரச நீல மலர் சரிகை ஆரி பிளவுஸ்',
    subtitleEn: 'Bridal Aari · Floral Zari Work',
    subtitleTa: 'மணமகள் ஆரி · மலர் சரிகை வேலை',
    techniquesEn: ['Antique Gold Zari', 'Floral Butta Embroidery', 'Copper Zari Border'],
    techniquesTa: ['பழமையான தங்க சரிகை', 'மலர் பூட்டா எம்பிராய்டரி', 'செம்பு நிற சரிகை பார்டர்'],
    turnaroundEn: '10–14 Days',
    turnaroundTa: '10–14 நாட்கள்',
    descriptionEn:
      'Royal blue silk blouse with scattered gold floral Aari motifs, richly worked neckline and sleeve edges, and a contrasting copper zari hem.',
    descriptionTa:
      'அரச நீல பட்டுப் பிளவுஸில் சிறிய தங்க மலர் ஆரி வேலை, நுணுக்கமான கை மற்றும் கழுத்து பார்டர், செம்பு நிற சரிகை அடிப்பகுதியுடன்.',
    silkToneEn: 'Royal Blue Silk',
    silkToneTa: 'அரச நீல பட்டு',
  },
  {
    id: 'temple-peacock-sleeve',
    category: 'bridal',
    image: '/src/assets/images/peacock_emerald_aari_1796145589403.webp',
    titleEn: 'Mayil Emerald Elbow Sleeve Aari',
    titleTa: 'மரகதப் பச்சை மயில் ஆரி கை வேலைப்பாடு',
    subtitleEn: 'Bridal Aari · Peacock Motif',
    subtitleTa: 'மணமகள் ஆரி · மயில் வடிவமைப்பு',
    techniquesEn: ['Sculpted Peacock Plumes', 'Silk Thread Shading', 'Cut-Bead Border'],
    techniquesTa: ['மயில் தோகை வடிவமைப்பு', 'பட்டு நூல் நிழல் வேலை', 'கட்-பீட் பார்டர்'],
    turnaroundEn: '8–12 Days',
    turnaroundTa: '8–12 நாட்கள்',
    descriptionEn:
      'Rich temple emerald silk finished with an heirloom peacock elbow sleeve, crimson resham accents, and delicate woven zari borders.',
    descriptionTa:
      'மரகதப் பச்சை பட்டுத் துணியில் தங்க சரிகை மற்றும் சிவப்பு பட்டு நூல் கொண்டு நேர்த்தியாக நெய்யப்பட்ட மயில் தோகை வடிவமைப்பு.',
    silkToneEn: 'Temple Emerald Green',
    silkToneTa: 'மரகதப் பச்சை பட்டு',
  },
  {
    id: 'ivory-kasu-kundan',
    category: 'festive',
    image: '/src/assets/images/ivory_kundan_bridal_1796145587925.webp',
    titleEn: 'Rani Pink Kundan Bridal Blouse',
    titleTa: 'ராணி பிங்க் குந்தன் மணமகள் பிளவுஸ்',
    subtitleEn: 'Festive & Reception · Kundan Work',
    subtitleTa: 'விழா & வரவேற்பு · குந்தன் வேலை',
    techniquesEn: ['Kundan Embellishment', 'Gold Zari Sleeve Borders', 'Matching Bridal Necklace'],
    techniquesTa: ['குந்தன் கல் அலங்காரம்', 'தங்க சரிகை கை பார்டர்', 'பொருத்தமான மணமகள் மாலை'],
    turnaroundEn: '6–9 Days',
    turnaroundTa: '6–9 நாட்கள்',
    descriptionEn:
      'Vibrant rani-pink silk blouse with rows of kundan-style stones, ornate gold zari sleeve borders, and a matching bridal necklace.',
    descriptionTa:
      'ராணி பிங்க் பட்டுப் பிளவுஸில் வரிசையான குந்தன் கற்கள், அழகிய தங்க சரிகை கை பார்டர் மற்றும் பொருத்தமான மணமகள் மாலை.',
    silkToneEn: 'Bridal Rani Pink Silk',
    silkToneTa: 'மணமகள் ராணி பிங்க் பட்டு',
  },
  {
    id: 'maroon-salwar-brooch',
    category: 'detailing',
    image: '/src/assets/images/designer_salwar_patchwork_1796145588896.webp',
    titleEn: 'Peach Gold Kundan Bridal Blouse',
    titleTa: 'பீச் தங்க குந்தன் மணமகள் பிளவுஸ்',
    subtitleEn: 'Bridal Aari · Pearl & Zari Work',
    subtitleTa: 'மணமகள் ஆரி · முத்து & சரிகை வேலை',
    techniquesEn: ['Pearl Kundan Embroidery', 'Gold Zari Border', 'Beaded Sleeve Tassels'],
    techniquesTa: ['முத்து குந்தன் எம்பிராய்டரி', 'தங்க சரிகை பார்டர்', 'மணி அலங்கார கை ஓரம்'],
    turnaroundEn: '5–7 Days',
    turnaroundTa: '5–7 நாட்கள்',
    descriptionEn:
      'Peach silk blouse with dense pearl and kundan embellishment, ornate gold zari borders, and small beaded drops along the sleeve edge.',
    descriptionTa:
      'பீச் நிற பட்டுப் பிளவுஸில் அடர்த்தியான முத்து மற்றும் குந்தன் அலங்காரம், அழகிய தங்க சரிகை பார்டர், கை ஓரத்தில் சிறிய மணிகள்.',
    silkToneEn: 'Peach Gold Silk',
    silkToneTa: 'பீச் தங்க நிற பட்டு',
  },
  {
    id: 'kanchipuram-prepleating',
    category: 'tailoring',
    image: '/src/assets/images/saree_prepleating_drape_1796145589398.webp',
    titleEn: 'Blue Pearl Lattice Aari Blouse',
    titleTa: 'நீல முத்து வலைப்பின்னல் ஆரி பிளவுஸ்',
    subtitleEn: 'Bridal Aari · Pearl Grid Work',
    subtitleTa: 'மணமகள் ஆரி · முத்து வலை வேலை',
    techniquesEn: ['Pearl Lattice Embroidery', 'Gold Floral Beads', 'Green Bead Hem'],
    techniquesTa: ['முத்து வலை எம்பிராய்டரி', 'தங்க மலர் மணிகள்', 'பச்சை மணி ஓரம்'],
    turnaroundEn: '1–2 Days',
    turnaroundTa: '1–2 நாட்கள்',
    descriptionEn:
      'Violet-blue silk blouse detailed with a pearl-beaded lattice, gold floral centers, and green bead accents along the hem.',
    descriptionTa:
      'ஊதா கலந்த நீல பட்டுப் பிளவுஸில் முத்து மணிகளால் ஆன வலை வடிவம், தங்க மலர் மையங்கள் மற்றும் பச்சை மணி அலங்கார ஓரம்.',
    silkToneEn: 'Violet Blue Silk',
    silkToneTa: 'ஊதா கலந்த நீல பட்டு',
  },
  {
    id: 'atelier-hoop-craft',
    category: 'detailing',
    image: '/src/assets/images/atelier_aari_craftsmanship_1796145590102.webp',
    titleEn: 'Bespoke Net-Work, Painting & Hand Aari',
    titleTa: 'நெட்-ஒர்க், ஃபேப்ரிக் பெயிண்டிங் & கைவினை ஆரி',
    subtitleEn: 'Atelier Craft · Custom Patterns',
    subtitleTa: 'கைவினைக் கலை · தனிப்பயன் வடிவம்',
    techniquesEn: ['Fine Aari Hook Stitch', 'Fabric Painting', 'Net-Work Pattern Detailing'],
    techniquesTa: ['நுணுக்கமான ஆரி ஊசி தையல்', 'துணி ஓவியம் (Fabric Painting)', 'நெட்-ஒர்க் வடிவமைப்பு'],
    turnaroundEn: '5–10 Days',
    turnaroundTa: '5–10 நாட்கள்',
    descriptionEn:
      'Every motif is sketched to match your saree border and hand-worked on traditional wooden frames in our women-owned Urapakkam atelier.',
    descriptionTa:
      'உங்கள் புடவை பார்டருக்கு ஏற்றவாறு ஒவ்வொரு வடிவமும் கையால் வரையப்பட்டு ஊரப்பாக்கம் தையலகத்தில் நேர்த்தியாகத் தைக்கப்படுகிறது.',
    silkToneEn: 'Custom Saree-Matched',
    silkToneTa: 'புடவை நிறத்திற்கு ஏற்ப',
  },
];

export interface MessageStarterOption {
  id: string;
  labelEn: string;
  labelTa: string;
  templateEn: string;
  templateTa: string;
}

export const MESSAGE_STARTERS: MessageStarterOption[] = [
  {
    id: 'bridal-blouse',
    labelEn: 'Bridal Aari Blouse',
    labelTa: 'மணமகள் ஆரி பிளவுஸ்',
    templateEn:
      'I would like to enquire about a custom Bridal Aari embroidery blouse for my Kanchipuram silk saree. Please share design options, pricing, and fitting slot availability.',
    templateTa:
      'எனது காஞ்சிபுரம் பட்டுப் புடவைக்கு பிரத்யேக மணமகள் ஆரி பிளவுஸ் வடிவமைப்பு, விலை மற்றும் அளவு கொடுக்கும் நேரம் குறித்து அறிய விரும்புகிறேன்.',
  },
  {
    id: 'festive-aari',
    labelEn: 'Festive / Simple Aari',
    labelTa: 'விழாக்கால ஆரி வேலை',
    templateEn:
      'I am looking for an elegant festive Aari blouse with subtle zari border and pearl detailing. Could you share approximate pricing and turnaround time?',
    templateTa:
      'விழாக்காலத்திற்கு ஏற்ற நேர்த்தியான சரிகை மற்றும் முத்து ஆரி பிளவுஸ் வேலைப்பாடு குறித்த விலை மற்றும் கால அளவு விவரம் அறிய விரும்புகிறேன்.',
  },
  {
    id: 'custom-tailoring',
    labelEn: 'Custom Salwar & Tailoring',
    labelTa: 'சல்வார் & பிரத்யேக தையல்',
    templateEn:
      'I need custom ladies tailoring (salwar / designer blouse / patch & brooch detailing). When can I visit the Urapakkam atelier for measurements?',
    templateTa:
      'சல்வார் / டிசைனர் பிளவுஸ் / பேட்ச் & ப்ரோச் தையல் சேவைக்கு ஊரப்பாக்கம் தையலகத்தில் அளவு கொடுக்க எப்போது வரலாம்?',
  },
  {
    id: 'saree-prepleating',
    labelEn: 'Saree Pre-Pleating',
    labelTa: 'புடவை ப்ரீ-பிளீட்டிங்',
    templateEn:
      'I would like to book silk saree pre-pleating and box-folding for an upcoming event. Please let me know how many days in advance I should drop off the saree.',
    templateTa:
      'வரவிருக்கும் நிகழ்விற்கு பட்டுப் புடவை ப்ரீ-பிளீட்டிங் மற்றும் பாக்ஸ் ஃபோல்டிங் செய்ய எத்தனை நாட்களுக்கு முன் புடவையை கொடுக்க வேண்டும்?',
  },
];

export const UI_COPY = {
  en: {
    nav: {
      studio: 'Home',
      collections: 'Collections',
      order: 'Custom Message',
      visit: 'Visit Us',
      whatsapp: 'WhatsApp',
    },
    hero: {
      kicker: 'Urapakkam, Chennai · Women-Owned Atelier · Custom Aari & Tailoring',
      headline: 'Heirloom Aari embroidery crafted stitch by stitch.',
      subcopy:
        'Bespoke Kanchipuram bridal blouses, fine zari and pearl work, custom ladies tailoring, and precision saree pre-pleating by இழை Designers.',
      whatsappCta: 'Message on WhatsApp',
      callCta: 'Call Atelier',
      dialpadBtn: 'Open Dial Pad / Copy',
      dragHint: 'Drag to rotate 360° · Use zoom or views to inspect zari',
    },
    dock: {
      hoopMode: 'Aari Hoop',
      sareeMode: 'Saree Aari',
      silk: 'Silk Shade',
      motif: 'Zari Motif',
      view: 'Camera',
      heroView: 'Atelier',
      macroView: 'Stitch Macro',
      topView: 'Top View',
      hide: 'Hide Controls',
      show: 'Show Controls',
    },
    gallery: {
      eyebrow: 'Selected Works · Urapakkam Atelier',
      title: 'Bridal Aari, tailoring, and saree craft',
      description:
        'Explore bespoke bridal Aari blouse embroidery, custom Kanchipuram silk tailoring, and zari and pearl detailing from our women-owned Urapakkam atelier. Each design is drafted to your measurements and matched to your saree border.',
      tabs: {
        all: 'All Works',
        bridal: 'Bridal Aari',
        festive: 'Festive & Simple',
        tailoring: 'Tailoring & Pre-Pleating',
        detailing: 'Detailing & Brooch',
      },
      viewDetails: 'Inspect Work',
      turnaroundLabel: 'Typical Turnaround',
      silkLabel: 'Fabric Pairing',
      techniquesLabel: 'Craft Techniques',
      enquireWhatsapp: 'Enquire This Design on WhatsApp',
      callAboutDesign: 'Call Atelier About This Design',
    },
    order: {
      eyebrow: 'Direct Atelier Message',
      title: 'Write your custom bridal or tailoring message',
      subtitle:
        'Send a custom enquiry for bridal Aari embroidery, Kanchipuram blouse stitching, ladies tailoring, or saree pre-pleating in Urapakkam, Chennai. Describe your saree shade, motif idea, or sleeve style, then share reference photos directly in WhatsApp.',
      startersLabel: '01. Quick Message Starters',
      messageLabel: '02. Your Custom Message',
      messagePlaceholder:
        'Type your custom message here - e.g., saree colour, bridal or festive Aari motif idea, neckline & sleeve preference, or fitting questions...',
      nameLabel: '03. Your Name',
      namePlaceholder: 'e.g., Ananya',
      dateLabel: '04. Event or Delivery Date',
      clearBtn: 'Clear message',
      previewTitle: 'Custom WhatsApp Preview',
      sendBtn: 'Send Custom Message on WhatsApp',
      callAlt: 'Or Call Atelier Directly',
    },
    visit: {
      eyebrow: 'Visit the Atelier · Urapakkam, Chennai',
      title: 'Find இழை Designers near Shivan Temple',
      addressLabel: 'Atelier Address',
      hoursLabel: 'Atelier Hours',
      contactLabel: 'Direct Atelier Connect',
      directionsBtn: 'Open in Google Maps',
      copyAddressBtn: 'Copy Address',
      copiedAddress: 'Address Copied',
      copyPhoneBtn: 'Copy for Dial Pad',
      copiedPhone: 'Atelier Number Copied',
    },
    dialpad: {
      title: 'Direct Atelier Call & Dial Pad',
      subtitle: 'Tap Call Atelier Now to open your phone dial pad directly, or open our WhatsApp inbox.',
      callNow: 'Call Atelier Now',
      copyNumber: 'Copy Atelier Number',
      copied: 'Copied to Clipboard',
      whatsappInstead: 'Open WhatsApp Inbox',
    },
    quickBar: {
      whatsapp: 'WhatsApp',
      call: 'Call',
      copy: 'Copy No.',
      copied: 'Copied',
    },
    footer: {
      tagline: 'Women-owned Aari embroidery & custom ladies tailoring unit in Urapakkam, Chennai.',
      rights: 'இழை Designers – Aari Embroidery Works. All rights reserved.',
      mapsNotice: 'Interactive map powered by Google Maps Platform.',
    },
  },
  ta: {
    nav: {
      studio: 'முகப்பு',
      collections: 'வடிவமைப்புகள்',
      order: 'தனிப்பயன் செய்தி',
      visit: 'முகவரி',
      whatsapp: 'வாட்ஸ்அப்',
    },
    hero: {
      kicker: 'ஊரப்பாக்கம், சென்னை · பெண்கள் நடத்தும் தையலகம் · ஆரி & பிரத்யேக தையல்',
      headline: 'ஒவ்வொரு தையலிலும் பாரம்பரிய ஆரி கைவினை நேர்த்தி.',
      subcopy:
        'இழை Designers-இல் மணமகள் ஆரி பிளவுஸ், தங்க சரிகை மற்றும் முத்து வேலைப்பாடு, பெண்கள் பிரத்யேக தையல் மற்றும் துல்லியமான புடவை ப்ரீ-பிளீட்டிங்.',
      whatsappCta: 'வாட்ஸ்அப்பில் பேச',
      callCta: 'தையலகத்தை அழைக்க',
      dialpadBtn: 'டயல் பேட் / எண் நகலெடு',
      dragHint: '360° சுழற்றிப் பார்க்க இழுக்கவும் · ஜூம் மூலம் சரிகையை காணலாம்',
    },
    dock: {
      hoopMode: 'ஆரி வளையம்',
      sareeMode: 'புடவை ஆரி',
      silk: 'பட்டு நிறம்',
      motif: 'ஆரி வடிவம்',
      view: 'கோணம்',
      heroView: 'முழு தோற்றம்',
      macroView: 'நெருக்கமான தையல்',
      topView: 'மேல் பார்வை',
      hide: 'மறைக்க',
      show: 'கட்டுப்பாடுகள்',
    },
    gallery: {
      eyebrow: 'தேர்ந்தெடுக்கப்பட்ட வேலைப்பாடுகள் · ஊரப்பாக்கம்',
      title: 'மணமகள் ஆரி, தையல் மற்றும் புடவை கலை',
      description:
        'ஊரப்பாக்கத்தில் உள்ள பெண்கள் நடத்தும் இழை Designers தையலகத்தில் மணமகள் ஆரி பிளவுஸ், காஞ்சிபுரம் பட்டுத் தையல், சரிகை மற்றும் முத்து வேலைப்பாடுகளைப் பாருங்கள். ஒவ்வொரு வடிவமும் உங்கள் அளவுக்கும் புடவை பார்டருக்கும் ஏற்ப உருவாக்கப்படுகிறது.',
      tabs: {
        all: 'அனைத்தும்',
        bridal: 'மணமகள் ஆரி',
        festive: 'எளிய & விழாக்காலம்',
        tailoring: 'தையல் & ப்ரீ-பிளீட்டிங்',
        detailing: 'பேட்ச் & ப்ரோச்',
      },
      viewDetails: 'விவரம் காண்க',
      turnaroundLabel: 'வழக்கமான கால அளவு',
      silkLabel: 'பட்டுத் துணி இணைப்பு',
      techniquesLabel: 'கைவினை நுட்பங்கள்',
      enquireWhatsapp: 'இந்த வடிவமைப்பை வாட்ஸ்அப்பில் கேட்க',
      callAboutDesign: 'வடிவமைப்பு குறித்து அழைக்க',
    },
    order: {
      eyebrow: 'நேரடி தையலக செய்தி',
      title: 'உங்கள் பிரத்யேக ஆரி அல்லது தையல் செய்தியை எழுதுங்கள்',
      subtitle:
        'ஊரப்பாக்கம், சென்னையில் மணமகள் ஆரி வேலை, காஞ்சிபுரம் பிளவுஸ் தையல், பெண்கள் பிரத்யேக தையல் அல்லது புடவை ப்ரீ-பிளீட்டிங் குறித்து செய்தி அனுப்புங்கள். புடவை நிறம், வடிவமைப்பு யோசனை அல்லது கை வடிவத்தை விவரித்து, வாட்ஸ்அப்பில் படங்களையும் பகிரலாம்.',
      startersLabel: '01. விரைவு செய்தித் தொடக்கங்கள்',
      messageLabel: '02. உங்கள் தனிப்பயன் செய்தி',
      messagePlaceholder:
        'உங்கள் செய்தியை இங்கே எழுதுங்கள் - உ.ம்., புடவை நிறம், மணமகள் ஆரி வேலைப்பாடு, கை வடிவம் அல்லது அளவு விவரம்...',
      nameLabel: '03. உங்கள் பெயர்',
      namePlaceholder: 'உ.ம்., அனன்யா',
      dateLabel: '04. நிகழ்வு அல்லது தேவையான தேதி',
      clearBtn: 'செய்தியை அழி',
      previewTitle: 'வாட்ஸ்அப் செய்தி முன்னோட்டம்',
      sendBtn: 'தனிப்பயன் செய்தியை வாட்ஸ்அப்பில் அனுப்பவும்',
      callAlt: 'அல்லது நேரடியாக அழைக்க',
    },
    visit: {
      eyebrow: 'நேரில் வரவேற்கிறோம் · ஊரப்பாக்கம், சென்னை',
      title: 'சிவன் கோவில் அருகே இழை Designers',
      addressLabel: 'தையலக முகவரி',
      hoursLabel: 'திறந்திருக்கும் நேரம்',
      contactLabel: 'நேரடி தொடர்பு',
      directionsBtn: 'கூகுள் மேப்ஸில் வழி காண்க',
      copyAddressBtn: 'முகவரி நகலெடு',
      copiedAddress: 'முகவரி நகலெடுக்கப்பட்டது',
      copyPhoneBtn: 'டயல் பேடுக்கு நகலெடு',
      copiedPhone: 'தையலக எண் நகலெடுக்கப்பட்டது',
    },
    dialpad: {
      title: 'நேரடி அழைப்பு & டயல் பேட்',
      subtitle: 'நேரடியாக அழைக்க கீழே அழுத்தவும் - உங்கள் போன் டயல் பேட் தானாக திறக்கும்.',
      callNow: 'தையலகத்தை அழைக்க',
      copyNumber: 'எண் நகலெடு',
      copied: 'நகலெடுக்கப்பட்டது',
      whatsappInstead: 'வாட்ஸ்அப் இன்பாக்ஸ் திறக்க',
    },
    quickBar: {
      whatsapp: 'வாட்ஸ்அப்',
      call: 'அழைப்பு',
      copy: 'எண் நகல்',
      copied: 'நகலானது',
    },
    footer: {
      tagline: 'ஊரப்பாக்கம், சென்னையில் பெண்கள் நடத்தும் ஆரி எம்பிராய்டரி மற்றும் பிரத்யேக தையலகம்.',
      rights: 'இழை Designers – Aari Embroidery Works. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
      mapsNotice: 'Google Maps Platform மூலம் வழங்கப்படும் வரைபடம்.',
    },
  },
} as const;
