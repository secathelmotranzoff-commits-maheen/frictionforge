import type {
  AccentColorKey,
  BlueprintConfig,
  FrictionMappingItem,
  GreetingLanguage,
  IndustryType,
  ToneStyle,
} from '../types/blueprint';

export const INDUSTRIES: IndustryType[] = [
  'Coaching/Education',
  'Clinic/Healthcare',
  'Real Estate',
  'Manufacturing/B2B',
  'Retail/Services',
];

export const PRIMARY_GOALS: BlueprintConfig['primaryGoal'][] = [
  'Capture Leads',
  'Answer Pricing/FAQs',
  'Book Callbacks',
];

export const TONE_OPTIONS: ToneStyle[] = [
  'Professional & Formal',
  'Warm & Friendly',
  'Short & Direct',
];

export const GREETING_LANGUAGES: GreetingLanguage[] = [
  'English',
  'Hindi',
  'Malayalam',
  'Tamil',
  'Hinglish',
];

export const INDUSTRY_PRESET_BUTTONS: { label: string; industry: IndustryType }[] = [
  { label: 'Coaching Centre', industry: 'Coaching/Education' },
  { label: 'Clinic / Healthcare', industry: 'Clinic/Healthcare' },
  { label: 'Real Estate Agency', industry: 'Real Estate' },
  { label: 'Manufacturing / B2B', industry: 'Manufacturing/B2B' },
];

export const GREETING_TEMPLATES: Record<
  GreetingLanguage,
  (businessName: string, tone: ToneStyle) => string
> = {
  English: (name, tone) =>
    tone === 'Short & Direct'
      ? `Hi. Ask ${name} about pricing, timings, or services.`
      : tone === 'Warm & Friendly'
        ? `Welcome to ${name}! We are happy to help—ask anything about our pricing, timings, or services.`
        : `Hello! Welcome to ${name}. Please ask any question regarding our offerings, pricing, or schedules.`,
  Hindi: (name, tone) =>
    tone === 'Short & Direct'
      ? `नमस्ते। ${name} के शुल्क, समय या सेवाओं के बारे में पूछें।`
      : `नमस्ते! ${name} में आपका स्वागत है। कृपया हमारी सेवाओं, शुल्क या समय के बारे में अपना प्रश्न पूछें।`,
  Malayalam: (name, tone) =>
    tone === 'Short & Direct'
      ? `നമസ്കാരം. ${name}-ന്റെ ഫീസ്, സമയം, സേവനങ്ങൾ എന്നിവയെക്കുറിച്ച് ചോദിക്കൂ.`
      : `നമസ്കാരം! ${name}-ലേക്ക് സ്വാഗതം. ഞങ്ങളുടെ സേവനങ്ങൾ, ഫീസ്, സമയം എന്നിവയെക്കുറിച്ച് എന്തെങ്കിലും സംശയമുണ്ടെങ്കിൽ ചോദിക്കൂ.`,
  Tamil: (name, tone) =>
    tone === 'Short & Direct'
      ? `வணக்கம். ${name} கட்டணம், நேரம் மற்றும் சேவைகள் பற்றி கேளுங்கள்.`
      : `வணக்கம்! ${name}-க்கு உங்களை வரவேற்கிறோம். எங்கள் சேவைகள், கட்டணம் மற்றும் நேரம் குறித்து உங்கள் கேள்விகளைக் கேளுங்கள்.`,
  Hinglish: (name, tone) =>
    tone === 'Short & Direct'
      ? `Hi! ${name} ki fees, timings ya services ke baare mein poochein.`
      : `Namaste! ${name} mein aapka swagat hai. Aap pricing, timings ya services ke baare mein kuch bhi pooch sakte hain.`,
};

export const ACCENT_PALETTES: Record<
  AccentColorKey,
  {
    label: string;
    hex: string;
    hoverHex: string;
    softBg: string;
    ringClass: string;
  }
> = {
  indigo: {
    label: 'Indigo',
    hex: '#4f46e5',
    hoverHex: '#4338ca',
    softBg: 'rgba(79, 70, 229, 0.14)',
    ringClass: 'ring-indigo-500',
  },
  emerald: {
    label: 'Emerald',
    hex: '#059669',
    hoverHex: '#047857',
    softBg: 'rgba(5, 150, 105, 0.14)',
    ringClass: 'ring-emerald-500',
  },
  sky: {
    label: 'Steel Blue',
    hex: '#0284c7',
    hoverHex: '#0369a1',
    softBg: 'rgba(2, 132, 199, 0.14)',
    ringClass: 'ring-sky-500',
  },
  amber: {
    label: 'Amber',
    hex: '#d97706',
    hoverHex: '#b45309',
    softBg: 'rgba(217, 119, 6, 0.14)',
    ringClass: 'ring-amber-500',
  },
};

export const FRICTION_SOLUTIONS: FrictionMappingItem[] = [
  {
    number: '01',
    frictionTitle: 'Unclear ROI & Cost Sprawl',
    frictionDetail: 'Open-ended AI assistants burn tokens on off-topic chats with no measurable conversion.',
    solutionTitle: 'Fixed-scope lead widget with built-in spend cap',
    solutionDetail: 'Locks responses to Short or Medium length caps and steers every conversation toward lead capture or callback booking.',
    builtInControl: 'Step 1 & 5 · Goal Lock + Token Cap',
  },
  {
    number: '02',
    frictionTitle: 'Scattered Business Data',
    frictionDetail: 'Pricing PDFs, timings, and brochures sit in disconnected folders, causing inconsistent answers.',
    solutionTitle: 'Single structured FAQ & pricing knowledge pack',
    solutionDetail: 'Consolidates approved offerings, pricing, and policies into one grounded JSON bundle with zero-hallucination prompting.',
    builtInControl: 'Step 2 · Grounded Knowledge Pack',
  },
  {
    number: '03',
    frictionTitle: 'Disconnected Systems',
    frictionDetail: 'Legacy CRMs and ERPs stall launches with months of custom API integration work.',
    solutionTitle: 'Built-in webhook & email lead routing',
    solutionDetail: 'Routes qualified enquiries directly to your inbox, Google Sheets, Zapier, Make, or WhatsApp fallback without touching your ERP.',
    builtInControl: 'Step 3 · Zero-ERP Lead Pipe',
  },
  {
    number: '04',
    frictionTitle: 'Low Trust & DPDP Privacy Risk',
    frictionDetail: 'Customers distrust AI that invents discounts or collects contact details without explicit consent.',
    solutionTitle: 'Strict grounding, DPDP consent & human handoff',
    solutionDetail: 'Enforces "answer only from approved text" rules, mandatory DPDP consent checkbox before submission, and instant human escalation.',
    builtInControl: 'Step 4 · Guardrails & DPDP Gate',
  },
  {
    number: '05',
    frictionTitle: 'Technical & Skills Gap',
    frictionDetail: 'Small teams lack full-stack engineers to wire frontend widgets, serverless endpoints, and environment keys.',
    solutionTitle: '1-click tested .zip export with 3-step README',
    solutionDetail: 'Packages a standalone widget, serverless Gemini API handler, config.json, vercel.json, and .env.example ready for GitHub & Vercel.',
    builtInControl: 'Export · 6-File Production Bundle',
  },
];

export const SAMPLE_BLUEPRINTS: Record<
  IndustryType,
  {
    businessName: string;
    knowledgePack: string;
    leadEmail: string;
    whatsappNumber: string;
  }
> = {
  'Coaching/Education': {
    businessName: 'Apex Career Academy',
    leadEmail: 'admissions@apexcareeracademy.in',
    whatsappNumber: '+91 98201 44510',
    knowledgePack: `Courses & Fees:
- Full-Stack Web Cohort (16 weeks, live weekend batches): INR 28,000 total (2-installment option available).
- Applied Data Analytics Bootcamp (12 weeks, weekday evenings): INR 22,500 total.
- Interview Prep Sprint (4 weeks): INR 7,500.

Batch Timings & Format:
- Live online classes via Zoom with recorded backup access for 12 months.
- Weekend Cohort: Saturdays & Sundays, 10:00 AM to 1:00 PM IST.
- Weekday Cohort: Tue/Thu/Fri, 7:30 PM to 9:30 PM IST.

Policies & Support:
- 7-day no-questions-asked refund policy from batch start date.
- Doubt resolution via mentor desk Mon-Sat, 10:00 AM to 7:00 PM IST.
- Free 15-minute syllabus counseling call available before enrollment.`,
  },
  'Clinic/Healthcare': {
    businessName: 'ClearCare Dental & Ortho Clinic',
    leadEmail: 'appointments@clearcareclinic.com',
    whatsappNumber: '+91 98112 77320',
    knowledgePack: `Treatments & Consultation Fees:
- General Dental Checkup & Digital X-Ray: INR 600.
- Scaling & Polishing (Ultrasonic Cleaning): INR 1,500.
- Clear Aligner Assessment & 3D Scan: INR 1,200 (adjusted against treatment plan).
- Root Canal Therapy (Single Sitting): INR 4,500 to INR 6,500 depending on tooth position.

Clinic Hours & Location:
- Monday to Saturday: 9:30 AM to 8:00 PM.
- Sunday: 10:00 AM to 2:00 PM (by prior appointment only).
- Address: 2nd Floor, Lotus Plaza, Indiranagar 100ft Road, Bengaluru.

Safety & Booking Policy:
- Walk-ins welcome for emergencies; scheduled slots wait under 10 minutes.
- Strict Class-B autoclave sterilization for all instruments.
- Note: Exact treatment estimates require an in-clinic dentist examination.`,
  },
  'Real Estate': {
    businessName: 'Crestline Urban Realty',
    leadEmail: 'sales@crestlinerealty.com',
    whatsappNumber: '+91 98450 61290',
    knowledgePack: `Active Residential Projects:
- Crestline Greens (Whitefield): 2 BHK (1,180 sq ft) starting INR 89 Lakhs; 3 BHK (1,590 sq ft) starting INR 1.24 Cr. Possession: Dec 2027.
- Crestline Courtyard (North Expressway): Ready-to-move 3 BHK villas starting INR 1.85 Cr.

Site Visits & Documentation:
- Guided site visits daily from 10:00 AM to 6:30 PM with cab pickup on request.
- RERA registered projects; approved by SBI, HDFC, and ICICI home loans.
- Zero brokerage on direct developer inventory.

Payment Schedule:
- 10% booking amount, 80% construction-linked milestones, 10% on handover.`,
  },
  'Manufacturing/B2B': {
    businessName: 'Kinetix Precision Components',
    leadEmail: 'rfq@kinetixprecision.com',
    whatsappNumber: '+91 98220 33840',
    knowledgePack: `Capabilities & Machining Tolerances:
- 3-Axis and 5-Axis CNC Milling & Turning for Aluminum 6061/7075, SS304, SS316, and Brass.
- Standard machining tolerance: +/- 0.02 mm; tight precision up to +/- 0.005 mm on request.
- Sheet metal laser cutting and powder coating up to 8 mm thickness.

MOQ & Lead Times:
- Prototyping MOQ: 5 units (dispatch in 5-7 business days).
- Production Batch MOQ: 100 units (dispatch in 2-3 weeks).
- ISO 9001:2015 certified inspection reports shipped with every batch.

RFQ Requirements:
- Send STEP/IGES/DXF drawings and target annual volume for formal quotation within 24 hours.`,
  },
  'Retail/Services': {
    businessName: 'BrightLeaf Home & Office Care',
    leadEmail: 'bookings@brightleafcare.com',
    whatsappNumber: '+91 98711 50420',
    knowledgePack: `Service Packages & Pricing:
- Deep Home Cleaning (2 BHK): INR 3,499; (3 BHK): INR 4,499. Includes kitchen degreasing, bathroom descaling, and balcony wash.
- Sofa & Upholstery Steam Sanitization: INR 499 per seat.
- Monthly Office Maintenance Plan (up to 2,500 sq ft): INR 12,000/month.

Service Hours & Guarantee:
- Operational daily 8:00 AM to 8:00 PM across city limits.
- Eco-safe, pet-friendly cleaning solutions included in price.
- 24-hour free rework guarantee if any checklist item is missed.`,
  },
};

export function darkenHex(hex: string, amount = 18): string {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return '#4338ca';
  const num = parseInt(clean, 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0x00ff) - amount);
  const b = Math.max(0, (num & 0x0000ff) - amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

export function resolveAccentPalette(config: BlueprintConfig): {
  hex: string;
  hoverHex: string;
  isCustom: boolean;
} {
  const custom = (config.customHexColor || '').trim();
  if (/^#[0-9a-fA-F]{6}$/.test(custom)) {
    return {
      hex: custom,
      hoverHex: darkenHex(custom, 20),
      isCustom: true,
    };
  }
  const base = ACCENT_PALETTES[config.accentColor] || ACCENT_PALETTES.indigo;
  return {
    hex: base.hex,
    hoverHex: base.hoverHex,
    isCustom: false,
  };
}

export const CALLBACK_TIME_SLOTS: string[] = [
  'Morning (9:00 AM - 12:00 PM)',
  'Afternoon (12:00 PM - 4:00 PM)',
  'Evening (4:00 PM - 8:00 PM)',
  'Tomorrow Morning (9:00 AM - 12:00 PM)',
];

export const INITIAL_BLUEPRINT: BlueprintConfig = {
  businessName: '',
  industry: 'Coaching/Education',
  primaryGoal: 'Capture Leads',
  accentColor: 'indigo',
  customHexColor: '',
  tone: 'Professional & Formal',
  greetingLanguage: 'English',
  knowledgePack: '',
  leadEmail: '',
  webhookUrl: '',
  whatsappNumber: '',
  strictGrounding: true,
  dpdpConsent: true,
  humanEscalation: true,
  plugins: {
    whatsappQuickChat: false,
    callbackTimePicker: false,
    googleSheetsWebhookFormatter: false,
  },
  apiMode: 'byo-gemini-env',
  maxResponseLength: 'Short',
};
