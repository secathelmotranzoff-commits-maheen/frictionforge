import {
  GREETING_LANGUAGES,
  INDUSTRIES,
  INITIAL_BLUEPRINT,
  PRIMARY_GOALS,
  resolveAccentPalette,
  SAMPLE_BLUEPRINTS,
  TONE_OPTIONS,
} from '../data/frictionsAndSamples';
import type { BlueprintConfig, ScanCheckResult } from '../types/blueprint';

export function sanitizeBlueprintConfig(raw: unknown): BlueprintConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return INITIAL_BLUEPRINT;
  }
  const data = raw as Partial<BlueprintConfig>;

  const rawPlugins =
    data.plugins && typeof data.plugins === 'object' && !Array.isArray(data.plugins)
      ? (data.plugins as Partial<BlueprintConfig['plugins']>)
      : {};

  return {
    ...INITIAL_BLUEPRINT,
    businessName: typeof data.businessName === 'string' ? data.businessName : INITIAL_BLUEPRINT.businessName,
    industry: INDUSTRIES.includes(data.industry as BlueprintConfig['industry'])
      ? (data.industry as BlueprintConfig['industry'])
      : INITIAL_BLUEPRINT.industry,
    primaryGoal: PRIMARY_GOALS.includes(data.primaryGoal as BlueprintConfig['primaryGoal'])
      ? (data.primaryGoal as BlueprintConfig['primaryGoal'])
      : INITIAL_BLUEPRINT.primaryGoal,
    accentColor:
      data.accentColor === 'indigo' ||
      data.accentColor === 'emerald' ||
      data.accentColor === 'sky' ||
      data.accentColor === 'amber'
        ? data.accentColor
        : INITIAL_BLUEPRINT.accentColor,
    customHexColor:
      typeof data.customHexColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(data.customHexColor.trim())
        ? data.customHexColor.trim()
        : '',
    tone: TONE_OPTIONS.includes(data.tone as BlueprintConfig['tone'])
      ? (data.tone as BlueprintConfig['tone'])
      : INITIAL_BLUEPRINT.tone,
    greetingLanguage: GREETING_LANGUAGES.includes(
      data.greetingLanguage as BlueprintConfig['greetingLanguage']
    )
      ? (data.greetingLanguage as BlueprintConfig['greetingLanguage'])
      : INITIAL_BLUEPRINT.greetingLanguage,
    knowledgePack: typeof data.knowledgePack === 'string' ? data.knowledgePack : INITIAL_BLUEPRINT.knowledgePack,
    leadEmail: typeof data.leadEmail === 'string' ? data.leadEmail : INITIAL_BLUEPRINT.leadEmail,
    webhookUrl: typeof data.webhookUrl === 'string' ? data.webhookUrl : INITIAL_BLUEPRINT.webhookUrl,
    whatsappNumber: typeof data.whatsappNumber === 'string' ? data.whatsappNumber : INITIAL_BLUEPRINT.whatsappNumber,
    strictGrounding:
      typeof data.strictGrounding === 'boolean'
        ? data.strictGrounding
        : INITIAL_BLUEPRINT.strictGrounding,
    dpdpConsent:
      typeof data.dpdpConsent === 'boolean' ? data.dpdpConsent : INITIAL_BLUEPRINT.dpdpConsent,
    humanEscalation:
      typeof data.humanEscalation === 'boolean'
        ? data.humanEscalation
        : INITIAL_BLUEPRINT.humanEscalation,
    plugins: {
      whatsappQuickChat:
        typeof rawPlugins.whatsappQuickChat === 'boolean'
          ? rawPlugins.whatsappQuickChat
          : INITIAL_BLUEPRINT.plugins.whatsappQuickChat,
      callbackTimePicker:
        typeof rawPlugins.callbackTimePicker === 'boolean'
          ? rawPlugins.callbackTimePicker
          : INITIAL_BLUEPRINT.plugins.callbackTimePicker,
      googleSheetsWebhookFormatter:
        typeof rawPlugins.googleSheetsWebhookFormatter === 'boolean'
          ? rawPlugins.googleSheetsWebhookFormatter
          : INITIAL_BLUEPRINT.plugins.googleSheetsWebhookFormatter,
    },
    apiMode: 'byo-gemini-env',
    maxResponseLength:
      data.maxResponseLength === 'Short' || data.maxResponseLength === 'Medium'
        ? data.maxResponseLength
        : INITIAL_BLUEPRINT.maxResponseLength,
  };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

export function slugifyBusinessName(name: string): string {
  const cleaned = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'business';
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidWebhookUrl(value: string): boolean {
  return URL_REGEX.test(value.trim());
}

export function buildExportConfigObject(config: BlueprintConfig) {
  const name = config.businessName.trim() || 'Your Business';
  const maxOutputTokens = config.maxResponseLength === 'Short' ? 220 : 480;
  const resolvedPalette = resolveAccentPalette(config);

  return {
    businessName: name,
    industry: config.industry,
    primaryGoal: config.primaryGoal,
    accentColor: config.accentColor,
    customHexColor: resolvedPalette.isCustom ? resolvedPalette.hex : '',
    resolvedAccentHex: resolvedPalette.hex,
    tone: config.tone,
    greetingLanguage: config.greetingLanguage,
    knowledgePack: config.knowledgePack.trim(),
    routing: {
      leadEmail: config.leadEmail.trim(),
      webhookConfigured: Boolean(config.webhookUrl.trim()),
      webhookUrlHint: config.webhookUrl.trim() ? 'Configured via LEAD_WEBHOOK_URL env' : '',
      whatsappNumber: config.whatsappNumber.trim(),
    },
    guardrails: {
      strictGrounding: config.strictGrounding,
      dpdpConsentRequired: config.dpdpConsent,
      humanEscalationEnabled: config.humanEscalation,
    },
    plugins: {
      whatsappQuickChat: config.plugins.whatsappQuickChat,
      callbackTimePicker: config.plugins.callbackTimePicker,
      googleSheetsWebhookFormatter: config.plugins.googleSheetsWebhookFormatter,
    },
    limits: {
      apiMode: config.apiMode,
      maxResponseLength: config.maxResponseLength,
      maxOutputTokens,
    },
  };
}

export function buildGroundingSystemPrompt(config: BlueprintConfig): string {
  const business = config.businessName.trim() || 'this business';
  const lengthRule =
    config.maxResponseLength === 'Short'
      ? 'Keep every reply concise: maximum 2-3 short sentences (under 75 words).'
      : 'Keep every reply structured and clear: maximum 4-5 sentences or concise bullet points (under 150 words).';

  const toneRule =
    config.tone === 'Warm & Friendly'
      ? 'Tone: Warm, approachable, and helpful while remaining accurate.'
      : config.tone === 'Short & Direct'
        ? 'Tone: Crisp, direct, and to the point with minimal filler words.'
        : 'Tone: Professional, polite, and business-formal.';

  const languageRule =
    config.greetingLanguage === 'English'
      ? 'Language: Respond in clear English (or match the visitor language if they write in another language).'
      : `Preferred greeting & default reply language: ${config.greetingLanguage} (switch naturally to English only if the visitor explicitly writes in English).`;

  const groundingRule = config.strictGrounding
    ? 'STRICT GROUNDING RULE: Answer ONLY using facts explicitly written in the Approved Knowledge Pack below. Never invent, estimate, or extrapolate prices, discounts, schedules, or policies. If the answer is not in the Approved Knowledge Pack, state clearly that you do not have that detail and invite the visitor to submit the enquiry form or tap the Human Escalation button.'
    : 'Use the Approved Knowledge Pack below as your primary source. Stay helpful, clear, and aligned with the business goal.';

  const goalRule =
    config.primaryGoal === 'Capture Leads'
      ? 'Primary goal: Answer the question accurately and encourage the visitor to leave their contact details in the Lead Form.'
      : config.primaryGoal === 'Book Callbacks'
        ? 'Primary goal: Answer the question accurately and prompt the visitor to request a callback with their preferred time.'
        : 'Primary goal: Answer pricing and FAQ questions accurately from the approved pack, then offer follow-up support if needed.';

  return [
    `You are the official AI Enquiry Desk assistant for ${business} (${config.industry}).`,
    goalRule,
    toneRule,
    languageRule,
    groundingRule,
    lengthRule,
    '',
    'APPROVED KNOWLEDGE PACK:',
    config.knowledgePack.trim() || '(No approved business facts provided yet.)',
  ].join('\n');
}

export function runFivePointScan(config: BlueprintConfig): ScanCheckResult[] {
  const knowledgeLen = config.knowledgePack.trim().length;
  const emailTrimmed = config.leadEmail.trim();
  const webhookTrimmed = config.webhookUrl.trim();
  const businessTrimmed = config.businessName.trim();

  // 1. Knowledge density
  const knowledgePass = knowledgeLen >= 80;
  const check1: ScanCheckResult = {
    id: 'knowledge-density',
    title: 'Knowledge Density',
    frictionMapped: 'Scattered Business Data',
    status: knowledgePass ? 'pass' : 'warning',
    message: knowledgePass
      ? `${knowledgeLen} characters of approved facts loaded for grounded answers.`
      : `Only ${knowledgeLen} characters entered (minimum 80 required to avoid generic or empty replies).`,
    canAutoFix: !knowledgePass,
    autoFixLabel: 'Fill Sample Knowledge',
  };

  // 2. Guardrail check
  const guardrailPass = config.strictGrounding;
  const check2: ScanCheckResult = {
    id: 'guardrail-check',
    title: 'Strict Grounding Guardrail',
    frictionMapped: 'Low Trust & Hallucination Risk',
    status: guardrailPass ? 'pass' : 'warning',
    message: guardrailPass
      ? 'Strict "answer only from approved text" rule is active. Unstated prices will never be guessed.'
      : 'Strict Grounding is off. The assistant could extrapolate unapproved prices or commitments.',
    canAutoFix: !guardrailPass,
    autoFixLabel: 'Enable Strict Grounding',
  };

  // 3. Lead pipe check
  const hasValidEmail = emailTrimmed.length > 0 && isValidEmail(emailTrimmed);
  const hasValidWebhook = webhookTrimmed.length > 0 && isValidWebhookUrl(webhookTrimmed);
  const emailSyntaxError = emailTrimmed.length > 0 && !hasValidEmail;
  const webhookSyntaxError = webhookTrimmed.length > 0 && !hasValidWebhook;
  const leadPipePass = (hasValidEmail || hasValidWebhook) && !emailSyntaxError && !webhookSyntaxError;

  let leadMessage = 'Lead routing validated.';
  if (emailSyntaxError) {
    leadMessage = 'Lead notification email format appears invalid (example: team@company.com).';
  } else if (webhookSyntaxError) {
    leadMessage = 'Webhook URL must begin with http:// or https://.';
  } else if (!hasValidEmail && !hasValidWebhook) {
    leadMessage = 'No lead notification email or webhook URL configured. Captured leads will have nowhere to route.';
  } else if (hasValidEmail && hasValidWebhook) {
    leadMessage = `Dual lead pipe active: ${emailTrimmed} + Webhook endpoint.`;
  } else if (hasValidEmail) {
    leadMessage = `Email lead routing validated (${emailTrimmed}).`;
  } else {
    leadMessage = 'Webhook lead pipe validated.';
  }

  const check3: ScanCheckResult = {
    id: 'lead-pipe-check',
    title: 'Lead Pipe Validation',
    frictionMapped: 'Disconnected Systems',
    status: leadPipePass ? 'pass' : 'warning',
    message: leadMessage,
    canAutoFix: !leadPipePass,
    autoFixLabel: 'Apply Valid Sample Email',
  };

  // 4. DPDP compliance check
  const dpdpPass = config.dpdpConsent;
  const check4: ScanCheckResult = {
    id: 'dpdp-compliance',
    title: 'DPDP Privacy Consent Gate',
    frictionMapped: 'Low Trust & DPDP Privacy Risk',
    status: dpdpPass ? 'pass' : 'warning',
    message: dpdpPass
      ? 'Mandatory DPDP consent checkbox enforced prior to personal data submission.'
      : 'DPDP consent checkbox is disabled. Collecting phone/email without explicit consent creates compliance exposure.',
    canAutoFix: !dpdpPass,
    autoFixLabel: 'Enable DPDP Consent',
  };

  // 5. Deployment readiness
  let jsonValid = false;
  try {
    const exported = buildExportConfigObject(config);
    const serialized = JSON.stringify(exported);
    const parsed = JSON.parse(serialized);
    jsonValid = Boolean(parsed && parsed.businessName && parsed.guardrails && parsed.limits);
  } catch {
    jsonValid = false;
  }

  const hasBusinessName = businessTrimmed.length >= 2;
  const deployPass = hasBusinessName && jsonValid;

  const check5: ScanCheckResult = {
    id: 'deployment-readiness',
    title: 'Deployment Package Readiness',
    frictionMapped: 'Technical & Skills Gap',
    status: deployPass ? 'pass' : 'warning',
    message: deployPass
      ? `config.json validated and ${slugifyBusinessName(businessTrimmed)}-ai-desk.zip ready to bundle.`
      : !hasBusinessName
        ? 'Enter a Business Name (at least 2 characters) to brand the exported widget and slug.'
        : 'Configuration serialization check failed.',
    canAutoFix: !deployPass,
    autoFixLabel: 'Fill Sample Business Name',
  };

  return [check1, check2, check3, check4, check5];
}

export function applyAutoFixForCheck(
  checkId: ScanCheckResult['id'],
  current: BlueprintConfig
): BlueprintConfig {
  const sample = SAMPLE_BLUEPRINTS[current.industry];
  switch (checkId) {
    case 'knowledge-density':
      return {
        ...current,
        knowledgePack: sample.knowledgePack,
      };
    case 'guardrail-check':
      return {
        ...current,
        strictGrounding: true,
      };
    case 'lead-pipe-check': {
      const next = { ...current };
      if (!isValidEmail(current.leadEmail)) {
        next.leadEmail = sample.leadEmail;
      }
      if (current.webhookUrl.trim() && !isValidWebhookUrl(current.webhookUrl)) {
        next.webhookUrl = '';
      }
      if (!next.whatsappNumber.trim()) {
        next.whatsappNumber = sample.whatsappNumber;
      }
      return next;
    }
    case 'dpdp-compliance':
      return {
        ...current,
        dpdpConsent: true,
      };
    case 'deployment-readiness':
      return {
        ...current,
        businessName: current.businessName.trim().length >= 2 ? current.businessName : sample.businessName,
      };
    default:
      return current;
  }
}

const STOP_WORDS = new Set([
  'the', 'is', 'a', 'an', 'and', 'or', 'of', 'to', 'in', 'for', 'on', 'with',
  'what', 'when', 'where', 'how', 'much', 'are', 'do', 'you', 'your', 'can',
  'i', 'we', 'my', 'me', 'tell', 'about', 'please', 'have', 'any', 'at', 'by',
]);

export function generateGroundedFallbackReply(
  question: string,
  config: BlueprintConfig
): string {
  const pack = config.knowledgePack.trim();
  const business = config.businessName.trim() || 'our team';

  if (!pack) {
    return `No approved knowledge pack is loaded yet for ${business}. Add your pricing, timings, or FAQs in Step 2 (or click "Load Sample Data") to test grounded responses.`;
  }

  const cleanTokens = question
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  const lines = pack
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•]\s*/, '').trim())
    .filter((line) => line.length > 0 && !line.endsWith(':'));

  const scored = lines
    .map((line) => {
      const lower = line.toLowerCase();
      let score = 0;
      for (const token of cleanTokens) {
        if (lower.includes(token)) {
          score += 2;
        } else if (token.length >= 4 && lower.includes(token.slice(0, 4))) {
          score += 1;
        }
      }
      return { line, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const maxLines = config.maxResponseLength === 'Short' ? 2 : 4;

  if (scored.length === 0) {
    if (config.strictGrounding) {
      const escalationHint = config.humanEscalation
        ? 'Please tap "Talk to a Human" below or submit your enquiry so our team can give you an exact answer.'
        : 'Please submit your details in the enquiry form below so our team can respond accurately.';
      return `Based strictly on ${business}'s approved information, I don't have confirmed details for that question. ${escalationHint}`;
    }
    const previewLines = lines.slice(0, maxLines).join(' ');
    return `Here is what ${business} currently lists: ${previewLines}`;
  }

  const selected = scored.slice(0, maxLines).map((item) => item.line);
  const goalFollowUp =
    config.primaryGoal === 'Book Callbacks'
      ? 'Would you like to request a callback?'
      : config.primaryGoal === 'Capture Leads'
        ? 'Leave your details below if you want us to follow up.'
        : '';

  const combined = selected.join(' ');
  return goalFollowUp && config.maxResponseLength === 'Medium'
    ? `${combined} ${goalFollowUp}`
    : combined;
}

export async function queryLiveGeminiPreview(
  question: string,
  config: BlueprintConfig,
  apiKey: string
): Promise<string> {
  const systemInstruction = buildGroundingSystemPrompt(config);
  const maxOutputTokens = config.maxResponseLength === 'Short' ? 220 : 480;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey.trim()
    )}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: question }],
          },
        ],
        generationConfig: {
          maxOutputTokens,
          temperature: config.strictGrounding ? 0.1 : 0.4,
        },
      }),
    }
  );

  const payload = await response.json();
  if (!response.ok) {
    const errMsg = payload?.error?.message || `Gemini API returned HTTP ${response.status}`;
    throw new Error(errMsg);
  }

  const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response. Try rephrasing your question.');
  }

  return text.trim();
}
