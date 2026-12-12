import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  Sparkles,
  Upload,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ACCENT_PALETTES,
  GREETING_LANGUAGES,
  INDUSTRIES,
  INDUSTRY_PRESET_BUTTONS,
  PRIMARY_GOALS,
  resolveAccentPalette,
  SAMPLE_BLUEPRINTS,
  TONE_OPTIONS,
} from '../data/frictionsAndSamples';
import type { AccentColorKey, BlueprintConfig, IndustryType } from '../types/blueprint';
import {
  isValidEmail,
  isValidWebhookUrl,
  sanitizeBlueprintConfig,
  slugifyBusinessName,
} from '../utils/scanner';

interface BlueprintFormProps {
  config: BlueprintConfig;
  activeStep: number;
  onStepChange: (step: number) => void;
  onChange: (updater: (prev: BlueprintConfig) => BlueprintConfig) => void;
  onLoadSampleData: () => void;
  onReset: () => void;
  onJumpToScan: () => void;
}

const STEPS = [
  { num: 1, shortLabel: 'Identity' },
  { num: 2, shortLabel: 'Knowledge' },
  { num: 3, shortLabel: 'Routing' },
  { num: 4, shortLabel: 'Guardrails' },
  { num: 5, shortLabel: 'Cost & API' },
];

export function BlueprintForm({
  config,
  activeStep,
  onStepChange,
  onChange,
  onLoadSampleData,
  onReset,
  onJumpToScan,
}: BlueprintFormProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [ioNotice, setIoNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!ioNotice) return;
    const timer = setTimeout(() => setIoNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [ioNotice]);

  const emailInvalid = config.leadEmail.trim().length > 0 && !isValidEmail(config.leadEmail);
  const webhookInvalid =
    config.webhookUrl.trim().length > 0 && !isValidWebhookUrl(config.webhookUrl);
  const knowledgeLen = config.knowledgePack.trim().length;
  const resolvedPalette = resolveAccentPalette(config);

  const applyIndustryPreset = (industry: IndustryType) => {
    const sample = SAMPLE_BLUEPRINTS[industry];
    onChange((prev) => ({
      ...prev,
      industry,
      businessName: sample.businessName,
      knowledgePack: sample.knowledgePack,
      leadEmail: sample.leadEmail,
      whatsappNumber: sample.whatsappNumber,
    }));
    setIoNotice({
      type: 'ok',
      text: `Loaded "${sample.businessName}" preset.`,
    });
  };

  const handleSaveBlueprintJson = () => {
    const slug = slugifyBusinessName(config.businessName);
    const jsonText = JSON.stringify(config, null, 2);
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}-blueprint.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setIoNotice({
      type: 'ok',
      text: `Saved ${slug}-blueprint.json.`,
    });
  };

  const handleLoadBlueprintFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (
        !parsed ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed) ||
        !('businessName' in parsed || 'knowledgePack' in parsed || 'industry' in parsed)
      ) {
        throw new Error('Invalid blueprint JSON object.');
      }
      const next = sanitizeBlueprintConfig(parsed);
      onChange(() => next);
      setIoNotice({
        type: 'ok',
        text: `Imported blueprint from ${file.name}.`,
      });
    } catch {
      setIoNotice({
        type: 'err',
        text: 'Could not load file. Please select a valid FrictionForge .json blueprint.',
      });
    }
  };

  const stepComplete = (stepNum: number): boolean => {
    switch (stepNum) {
      case 1:
        return config.businessName.trim().length >= 2;
      case 2:
        return knowledgeLen >= 80;
      case 3:
        return (
          (isValidEmail(config.leadEmail) || isValidWebhookUrl(config.webhookUrl)) &&
          !emailInvalid &&
          !webhookInvalid
        );
      case 4:
        return config.strictGrounding && config.dpdpConsent;
      case 5:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0f1626] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-50">
            5-Step AI Product Blueprint
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
            Auto-saved locally. Configure your widget specifications below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSaveBlueprintJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save Blueprint (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load Blueprint</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => void handleLoadBlueprintFile(e)}
            className="hidden"
            aria-label="Upload blueprint JSON file"
          />

          <button
            type="button"
            onClick={() => {
              setIoNotice(null);
              onReset();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* 1-Click Industry Presets */}
      <div className="mt-4">
        <p className="text-xs font-medium text-slate-400 mb-2">
          1-Click Industry Presets
        </p>
        <div className="flex flex-wrap gap-2">
          {INDUSTRY_PRESET_BUTTONS.map((preset) => {
            const sample = SAMPLE_BLUEPRINTS[preset.industry];
            const isSelected =
              config.industry === preset.industry &&
              config.businessName === sample.businessName;
            return (
              <button
                key={preset.industry}
                type="button"
                onClick={() => applyIndustryPreset(preset.industry)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-600/20 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {ioNotice && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
              ioNotice.type === 'ok'
                ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                : 'border-rose-500/40 bg-rose-950/30 text-rose-300'
            }`}
          >
            {ioNotice.text}
          </motion.p>
        )}
      </AnimatePresence>

      {/* Stepper */}
      <div
        className="mt-4 grid grid-cols-5 gap-1.5 rounded-lg bg-slate-950/80 p-1 border border-slate-800/80"
        role="tablist"
        aria-label="Blueprint Steps"
      >
        {STEPS.map((step) => {
          const isActive = activeStep === step.num;
          const isDone = stepComplete(step.num);
          return (
            <button
              key={step.num}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onStepChange(step.num)}
              className={`relative flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="blueprint-step-indicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-md bg-indigo-600"
                  aria-hidden="true"
                />
              )}
              <span className="relative z-10 font-mono tabular-nums">{step.num}.</span>
              <span className="relative z-10 hidden sm:inline truncate">{step.shortLabel}</span>
              {isDone && !isActive && (
                <Check className="relative z-10 h-3 w-3 text-emerald-400 shrink-0 hidden md:inline" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="mt-6 min-h-[360px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
        {activeStep === 1 && (
          <div className="space-y-5">
            <div>
              <p className="font-mono text-xs text-indigo-400">Step 01 · Identity &amp; ROI Goal</p>
              <h3 className="mt-1 font-display text-base font-semibold text-slate-100">
                Define Business Identity &amp; Primary Conversion Goal
              </h3>
            </div>

            <div>
              <label
                htmlFor="business-name"
                className="block text-sm font-medium text-slate-200 mb-1.5"
              >
                Business Name <span className="text-rose-400">*</span>
              </label>
              <input
                id="business-name"
                type="text"
                value={config.businessName}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, businessName: e.target.value }))
                }
                placeholder="e.g., Apex Career Academy"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {config.businessName.trim().length === 1 && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Enter at least 2 characters for the business name.</span>
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="industry-select"
                className="block text-sm font-medium text-slate-200 mb-1.5"
              >
                Industry
              </label>
              <select
                id="industry-select"
                value={config.industry}
                onChange={(e) =>
                  onChange((prev) => ({
                    ...prev,
                    industry: e.target.value as BlueprintConfig['industry'],
                  }))
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {INDUSTRIES.map((ind) => (
                  <option key={ind} value={ind}>
                    {ind}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-200 mb-2">
                Primary Goal (Fixes Cost &amp; Scope Sprawl)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {PRIMARY_GOALS.map((goal) => {
                  const selected = config.primaryGoal === goal;
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => onChange((prev) => ({ ...prev, primaryGoal: goal }))}
                      className={`rounded-lg border px-3 py-2.5 text-left text-xs sm:text-sm font-medium transition-colors leading-snug cursor-pointer ${
                        selected
                          ? 'border-indigo-500 bg-indigo-600/20 text-white'
                          : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {goal}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="tone-select"
                  className="block text-sm font-medium text-slate-200 mb-1.5"
                >
                  Assistant Tone
                </label>
                <select
                  id="tone-select"
                  value={config.tone}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      tone: e.target.value as BlueprintConfig['tone'],
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {TONE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="greeting-language-select"
                  className="block text-sm font-medium text-slate-200 mb-1.5"
                >
                  Greeting Language
                </label>
                <select
                  id="greeting-language-select"
                  value={config.greetingLanguage}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      greetingLanguage: e.target.value as BlueprintConfig['greetingLanguage'],
                    }))
                  }
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  {GREETING_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-200 mb-2">
                Exported Widget Accent Color
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                {(Object.keys(ACCENT_PALETTES) as AccentColorKey[]).map((key) => {
                  const pal = ACCENT_PALETTES[key];
                  const selected = !resolvedPalette.isCustom && config.accentColor === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        onChange((prev) => ({
                          ...prev,
                          accentColor: key,
                          customHexColor: '',
                        }))
                      }
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        selected
                          ? 'border-slate-200 bg-slate-800 text-white'
                          : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-sm shrink-0"
                        style={{ backgroundColor: pal.hex }}
                        aria-hidden="true"
                      />
                      <span>{pal.label}</span>
                    </button>
                  );
                })}

                <label
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    resolvedPalette.isCustom
                      ? 'border-slate-200 bg-slate-800 text-white'
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <input
                    type="color"
                    value={resolvedPalette.hex}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, customHexColor: e.target.value }))
                    }
                    aria-label="Custom brand accent color"
                    className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="font-mono">
                    {resolvedPalette.isCustom ? resolvedPalette.hex.toUpperCase() : 'Custom'}
                  </span>
                </label>
              </div>
            </div>
          </div>
        )}

        {activeStep === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-indigo-400">Step 02 · Knowledge Pack</p>
                <h3 className="mt-1 font-display text-base font-semibold text-slate-100">
                  Approved Offerings, Pricing &amp; FAQ Grounding Text
                </h3>
              </div>

              <button
                type="button"
                onClick={onLoadSampleData}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/60 bg-indigo-600/15 px-3 py-2 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/25 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Load Sample Data</span>
              </button>
            </div>

            <p className="text-xs sm:text-sm text-slate-400">
              Paste only verified prices, timings, and policies. Your exported AI assistant is locked to this text so it never improvises unapproved discounts.
            </p>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="knowledge-pack" className="text-sm font-medium text-slate-200">
                  Approved Business Knowledge <span className="text-rose-400">*</span>
                </label>
                <span
                  className={`font-mono text-xs tabular-nums ${
                    knowledgeLen >= 80 ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {knowledgeLen} / 80 min chars
                </span>
              </div>
              <textarea
                id="knowledge-pack"
                rows={10}
                value={config.knowledgePack}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, knowledgePack: e.target.value }))
                }
                placeholder={`Example:\nCourses & Pricing:\n- Cohort A: INR 25,000 (12 weeks, weekends 10 AM - 1 PM)\n- Refund Policy: 7-day full refund\n- Location: Bengaluru / Live Online`}
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-3 text-sm text-slate-100 placeholder-slate-500 leading-relaxed focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              {knowledgeLen > 0 && knowledgeLen < 80 && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-amber-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Add {80 - knowledgeLen} more characters or click &quot;Load Sample Data&quot; to pass the Knowledge Density check.
                  </span>
                </p>
              )}
            </div>
          </div>
        )}

        {activeStep === 3 && (
          <div className="space-y-5">
            <div>
              <p className="font-mono text-xs text-indigo-400">Step 03 · Integration &amp; Lead Pipe</p>
              <h3 className="mt-1 font-display text-base font-semibold text-slate-100">
                Route Enquiries Without Touching Your ERP
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Provide a notification email, a webhook URL (Google Sheets Apps Script, Zapier, Make), or both.
              </p>
            </div>

            <div>
              <label htmlFor="lead-email" className="block text-sm font-medium text-slate-200 mb-1.5">
                Lead Notification Email <span className="text-xs font-normal text-slate-400">(or provide Webhook below)</span>
              </label>
              <input
                id="lead-email"
                type="email"
                value={config.leadEmail}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, leadEmail: e.target.value }))
                }
                placeholder="leads@yourbusiness.com"
                className={`w-full rounded-lg border bg-slate-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 ${
                  emailInvalid
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                    : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500'
                }`}
              />
              {emailInvalid && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Enter a valid email address (e.g., team@company.com).</span>
                </p>
              )}
            </div>

            <div>
              <label htmlFor="webhook-url" className="block text-sm font-medium text-slate-200 mb-1.5">
                Optional Webhook URL (Google Sheets / Zapier / Make)
              </label>
              <input
                id="webhook-url"
                type="url"
                value={config.webhookUrl}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, webhookUrl: e.target.value }))
                }
                placeholder="https://hooks.zapier.com/hooks/catch/..."
                className={`w-full rounded-lg border bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 ${
                  webhookInvalid
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500'
                    : 'border-slate-700 focus:border-indigo-500 focus:ring-indigo-500'
                }`}
              />
              {webhookInvalid && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Webhook URL must begin with https:// or http://.</span>
                </p>
              )}
              <p className="mt-1 text-xs text-slate-400">
                Exported into <span className="font-mono text-slate-300">.env.example</span> as{' '}
                <span className="font-mono text-slate-300">LEAD_WEBHOOK_URL</span> so your server keeps it private.
              </p>
            </div>

            <div>
              <label htmlFor="whatsapp-number" className="block text-sm font-medium text-slate-200 mb-1.5">
                WhatsApp Fallback Number (for Human Escalation)
              </label>
              <input
                id="whatsapp-number"
                type="tel"
                value={config.whatsappNumber}
                onChange={(e) =>
                  onChange((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                }
                placeholder="+91 98201 44510"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm font-mono text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        )}

        {activeStep === 4 && (
          <div className="space-y-5">
            <div>
              <p className="font-mono text-xs text-indigo-400">Step 04 · Trust &amp; Guardrails</p>
              <h3 className="mt-1 font-display text-base font-semibold text-slate-100">
                Prevent Hallucinations &amp; Enforce DPDP Consent
              </h3>
            </div>

            <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-950/60">
              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    Strict Grounding (Never guess unstated prices)
                  </p>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    Instructs the model to answer exclusively from your Knowledge Pack and refuse to invent pricing, discounts, or schedules.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.strictGrounding}
                  aria-label="Strict Grounding"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, strictGrounding: !prev.strictGrounding }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    config.strictGrounding ? 'bg-indigo-600' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      config.strictGrounding ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    DPDP Consent Checkbox before lead submit
                  </p>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    Blocks personal contact submission in both the widget UI and serverless endpoint unless explicit consent is checked.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.dpdpConsent}
                  aria-label="DPDP Consent Checkbox"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, dpdpConsent: !prev.dpdpConsent }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    config.dpdpConsent ? 'bg-indigo-600' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      config.dpdpConsent ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              <div className="flex items-start justify-between gap-4 p-4">
                <div>
                  <p className="text-sm font-semibold text-slate-100">
                    Human Escalation Button
                  </p>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    Displays a direct WhatsApp or Email handoff button inside the widget for complex questions or urgent buyers.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={config.humanEscalation}
                  aria-label="Human Escalation Button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, humanEscalation: !prev.humanEscalation }))
                  }
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                    config.humanEscalation ? 'bg-indigo-600' : 'bg-slate-700'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      config.humanEscalation ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Export Plugins Add-Ons */}
            <div className="pt-2">
              <div className="mb-2.5">
                <p className="font-mono text-xs text-indigo-400">Export Plugins (Optional Add-Ons)</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Injected directly into your exported <span className="font-mono text-slate-300">index.html</span>, <span className="font-mono text-slate-300">config.json</span>, and <span className="font-mono text-slate-300">api/chat.js</span>.
                </p>
              </div>

              <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 bg-slate-950/60">
                <div className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">
                      WhatsApp Quick-Chat Button
                    </p>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      Adds a floating WhatsApp quick-chat button inside the exported widget using your Step 3 WhatsApp number.
                    </p>
                    {config.plugins.whatsappQuickChat &&
                      config.whatsappNumber.replace(/[^0-9]/g, '').length < 7 && (
                        <p className="mt-1.5 text-xs text-amber-400">
                          Tip: Add a WhatsApp number in Step 3 so the floating button opens WhatsApp directly.
                        </p>
                      )}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.plugins.whatsappQuickChat}
                    aria-label="WhatsApp Quick-Chat Button"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        plugins: {
                          ...prev.plugins,
                          whatsappQuickChat: !prev.plugins.whatsappQuickChat,
                        },
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      config.plugins.whatsappQuickChat ? 'bg-indigo-600' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        config.plugins.whatsappQuickChat ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">
                      Preferred Callback Time Picker
                    </p>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      Adds a time-slot dropdown inside the widget&apos;s Lead Capture form so visitors can pick when to call back.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.plugins.callbackTimePicker}
                    aria-label="Preferred Callback Time Picker"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        plugins: {
                          ...prev.plugins,
                          callbackTimePicker: !prev.plugins.callbackTimePicker,
                        },
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      config.plugins.callbackTimePicker ? 'bg-indigo-600' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        config.plugins.callbackTimePicker ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-start justify-between gap-4 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-100">
                      Google Sheets Webhook Formatter
                    </p>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      Formats the <span className="font-mono text-slate-300">LEAD_WEBHOOK_URL</span> POST JSON for Google Apps Script, Zapier, and Make (<span className="font-mono text-slate-300">timestamp, businessName, visitorName, phone, question, consentGiven</span>).
                    </p>
                    {config.plugins.googleSheetsWebhookFormatter &&
                      !config.webhookUrl.trim() && (
                        <p className="mt-1.5 text-xs text-amber-400">
                          Tip: Add your Google Apps Script / Zapier / Make URL in Step 3 or `.env`.
                        </p>
                      )}
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={config.plugins.googleSheetsWebhookFormatter}
                    aria-label="Google Sheets Webhook Formatter"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        plugins: {
                          ...prev.plugins,
                          googleSheetsWebhookFormatter: !prev.plugins.googleSheetsWebhookFormatter,
                        },
                      }))
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      config.plugins.googleSheetsWebhookFormatter ? 'bg-indigo-600' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        config.plugins.googleSheetsWebhookFormatter ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeStep === 5 && (
          <div className="space-y-5">
            <div>
              <p className="font-mono text-xs text-indigo-400">Step 05 · Cost &amp; API Mode</p>
              <h3 className="mt-1 font-display text-base font-semibold text-slate-100">
                Lock Token Budgets &amp; Server-Side Key Deployment
              </h3>
            </div>

            <div className="rounded-lg border border-indigo-500/50 bg-indigo-950/25 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-100">
                  Bring Your Own Gemini API Key (Server .env Only)
                </p>
                <span className="font-mono text-xs text-emerald-400">Selected</span>
              </div>
              <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                Your exported <span className="font-mono text-indigo-300">.zip</span> includes an{' '}
                <span className="font-mono text-indigo-300">.env.example</span> template and{' '}
                <span className="font-mono text-indigo-300">api/chat.js</span> serverless route. You paste your{' '}
                <span className="font-mono text-indigo-300">GEMINI_API_KEY</span> directly into your hosting provider&apos;s secret settings—never in browser code.
              </p>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-200 mb-2">
                Max Response Length (Spend Cap)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, maxResponseLength: 'Short' }))
                  }
                  className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                    config.maxResponseLength === 'Short'
                      ? 'border-indigo-500 bg-indigo-600/20 text-white'
                      : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">Short</span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      ~220 tokens
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    2–3 direct sentences. Lowest API cost and fastest mobile readability.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, maxResponseLength: 'Medium' }))
                  }
                  className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                    config.maxResponseLength === 'Medium'
                      ? 'border-indigo-500 bg-indigo-600/20 text-white'
                      : 'border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">Medium</span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      ~480 tokens
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Up to 5 sentences or short bullet points for multi-tier pricing FAQs.
                  </p>
                </button>
              </div>
            </div>
          </div>
        )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Nav Controls */}
      <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-800 pt-4">
        <button
          type="button"
          onClick={() => onStepChange(Math.max(1, activeStep - 1))}
          disabled={activeStep === 1}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-4 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:border-slate-500 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>Previous</span>
        </button>

        <span className="font-mono text-xs text-slate-400 tabular-nums">
          Step {activeStep} of 5
        </span>

        {activeStep < 5 ? (
          <button
            type="button"
            onClick={() => onStepChange(Math.min(5, activeStep + 1))}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Next Step</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onJumpToScan}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Run Bug Scan</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
