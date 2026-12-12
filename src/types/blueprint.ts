export type IndustryType =
  | 'Coaching/Education'
  | 'Clinic/Healthcare'
  | 'Real Estate'
  | 'Manufacturing/B2B'
  | 'Retail/Services';

export type PrimaryGoal =
  | 'Capture Leads'
  | 'Answer Pricing/FAQs'
  | 'Book Callbacks';

export type ResponseLength = 'Short' | 'Medium';

export type AccentColorKey = 'indigo' | 'emerald' | 'sky' | 'amber';

export type ToneStyle =
  | 'Professional & Formal'
  | 'Warm & Friendly'
  | 'Short & Direct';

export type GreetingLanguage =
  | 'English'
  | 'Hindi'
  | 'Malayalam'
  | 'Tamil'
  | 'Hinglish';

export interface ExportPluginsConfig {
  whatsappQuickChat: boolean;
  callbackTimePicker: boolean;
  googleSheetsWebhookFormatter: boolean;
}

export interface BlueprintConfig {
  businessName: string;
  industry: IndustryType;
  primaryGoal: PrimaryGoal;
  accentColor: AccentColorKey;
  customHexColor?: string;
  tone: ToneStyle;
  greetingLanguage: GreetingLanguage;
  knowledgePack: string;
  leadEmail: string;
  webhookUrl: string;
  whatsappNumber: string;
  strictGrounding: boolean;
  dpdpConsent: boolean;
  humanEscalation: boolean;
  plugins: ExportPluginsConfig;
  apiMode: 'byo-gemini-env';
  maxResponseLength: ResponseLength;
}

export type ScanStatus = 'pass' | 'warning';

export type ScanCheckId =
  | 'knowledge-density'
  | 'guardrail-check'
  | 'lead-pipe-check'
  | 'dpdp-compliance'
  | 'deployment-readiness';

export interface ScanCheckResult {
  id: ScanCheckId;
  title: string;
  frictionMapped: string;
  status: ScanStatus;
  message: string;
  canAutoFix: boolean;
  autoFixLabel?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sourceMode?: 'grounded-fallback' | 'gemini-live';
  timestamp: string;
}

export interface FrictionMappingItem {
  number: string;
  frictionTitle: string;
  frictionDetail: string;
  solutionTitle: string;
  solutionDetail: string;
  builtInControl: string;
}
