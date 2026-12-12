import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  MessageSquare,
  PhoneCall,
  Send,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CALLBACK_TIME_SLOTS,
  GREETING_TEMPLATES,
  resolveAccentPalette,
} from '../data/frictionsAndSamples';
import type { BlueprintConfig, ChatMessage } from '../types/blueprint';
import {
  generateGroundedFallbackReply,
  isValidEmail,
  queryLiveGeminiPreview,
} from '../utils/scanner';

interface LivePreviewWidgetProps {
  config: BlueprintConfig;
}

const QUICK_PROMPTS: Record<BlueprintConfig['industry'], string[]> = {
  'Coaching/Education': ['What are the course fees?', 'When are weekend timings?', 'Do you offer a refund?'],
  'Clinic/Healthcare': ['What is the consultation fee?', 'What are clinic hours?', 'Can I book an aligner scan?'],
  'Real Estate': ['What is the 2 BHK price?', 'Where are the projects?', 'Are home loans approved?'],
  'Manufacturing/B2B': ['What is your prototype MOQ?', 'What tolerances do you hold?', 'How do I send an RFQ?'],
  'Retail/Services': ['How much is 2 BHK cleaning?', 'What are your service hours?', 'Is there a rework guarantee?'],
};

function isValidContactInput(value: string): boolean {
  const trimmed = value.trim();
  if (isValidEmail(trimmed)) return true;
  const digits = trimmed.replace(/[^0-9]/g, '');
  return digits.length >= 7;
}

export function LivePreviewWidget({ config }: LivePreviewWidgetProps) {
  const [previewTab, setPreviewTab] = useState<'chat' | 'lead'>('chat');
  const [question, setQuestion] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [inSessionKey, setInSessionKey] = useState('');

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatLogRef = useRef<HTMLDivElement | null>(null);

  // Lead form simulation state
  const [leadName, setLeadName] = useState('');
  const [leadContact, setLeadContact] = useState('');
  const [callbackSlot, setCallbackSlot] = useState(CALLBACK_TIME_SLOTS[0]);
  const [leadNote, setLeadNote] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [leadFeedback, setLeadFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const [escalationNotice, setEscalationNotice] = useState<string | null>(null);

  useEffect(() => {
    const el = chatLogRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, isSending]);

  const palette = resolveAccentPalette(config);
  const displayName = config.businessName.trim() || 'Your Business Name';
  const greetingText = GREETING_TEMPLATES[config.greetingLanguage](displayName, config.tone);
  const suggestions = QUICK_PROMPTS[config.industry];

  const handleAsk = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isSending) return;

    setChatError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuestion('');
    setIsSending(true);

    try {
      let replyText = '';
      let sourceMode: ChatMessage['sourceMode'] = 'grounded-fallback';

      if (inSessionKey.trim()) {
        replyText = await queryLiveGeminiPreview(trimmed, config, inSessionKey);
        sourceMode = 'gemini-live';
      } else {
        replyText = generateGroundedFallbackReply(trimmed, config);
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: replyText,
        sourceMode,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach Gemini API.';
      setChatError(msg);
    } finally {
      setIsSending(false);
    }
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleAsk(question);
  };

  const handleLeadSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLeadFeedback(null);

    if (leadName.trim().length < 2) {
      setLeadFeedback({
        type: 'err',
        text: 'Please enter a valid full name (at least 2 characters).',
      });
      return;
    }

    if (!isValidContactInput(leadContact)) {
      setLeadFeedback({
        type: 'err',
        text: 'Enter a valid email address or phone number (at least 7 digits).',
      });
      return;
    }

    if (config.dpdpConsent && !consentChecked) {
      setLeadFeedback({
        type: 'err',
        text: 'DPDP Consent Checkbox must be checked before submitting.',
      });
      return;
    }

    const destination = config.leadEmail.trim() || config.webhookUrl.trim() || 'configured endpoint';
    const slotSuffix = config.plugins.callbackTimePicker ? ` (Slot: ${callbackSlot})` : '';
    const formatNote = config.plugins.googleSheetsWebhookFormatter
      ? ' Formatted for Google Sheets/Zapier.'
      : '';
    setLeadFeedback({
      type: 'ok',
      text: `Simulated lead captured for ${displayName}${slotSuffix} and routed to ${destination}.${formatNote}`,
    });
    setLeadName('');
    setLeadContact('');
    setLeadNote('');
    setConsentChecked(false);
  };

  const escalationTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (escalationTimerRef.current !== null) {
        window.clearTimeout(escalationTimerRef.current);
      }
    };
  }, []);

  const handleHumanEscalationPreview = (viaPlugin = false) => {
    const phoneDigits = config.whatsappNumber.replace(/[^0-9]/g, '');
    const channel =
      phoneDigits.length >= 7
        ? `WhatsApp (${config.whatsappNumber.trim()})`
        : config.leadEmail.trim()
          ? `Email (${config.leadEmail.trim()})`
          : 'the Lead Capture form';
    setEscalationNotice(
      viaPlugin
        ? `Floating WhatsApp Quick-Chat button opens ${phoneDigits.length >= 7 ? `WhatsApp (${config.whatsappNumber.trim()})` : 'the Enquiry Form (add a WhatsApp number in Step 3)'} in the exported widget.`
        : `Human escalation button opens ${channel} in the exported widget.`
    );
    if (escalationTimerRef.current !== null) {
      window.clearTimeout(escalationTimerRef.current);
    }
    escalationTimerRef.current = window.setTimeout(() => setEscalationNotice(null), 4000);
  };

  return (
    <div id="preview" className="rounded-xl border border-slate-800 bg-[#0f1626] overflow-hidden">
      {/* Preview Top Bar */}
      <div className="border-b border-slate-800 bg-slate-900/60 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-400">
            {config.industry} · {config.tone} · {config.greetingLanguage}
          </p>
          <h3 className="font-display text-base font-bold text-slate-50 truncate max-w-[280px]">
            {displayName}
          </h3>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-950 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setPreviewTab('chat')}
            className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              previewTab === 'chat'
                ? 'text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {previewTab === 'chat' && (
              <motion.span
                layoutId="preview-mode-indicator"
                transition={{ type: 'spring', stiffness: 440, damping: 35 }}
                className="absolute inset-0 rounded-md bg-slate-800"
                aria-hidden="true"
              />
            )}
            <MessageSquare className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
            <span className="relative z-10">Test AI Chat</span>
          </button>
          <button
            type="button"
            onClick={() => setPreviewTab('lead')}
            className={`relative inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              previewTab === 'lead'
                ? 'text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {previewTab === 'lead' && (
              <motion.span
                layoutId="preview-mode-indicator"
                transition={{ type: 'spring', stiffness: 440, damping: 35 }}
                className="absolute inset-0 rounded-md bg-slate-800"
                aria-hidden="true"
              />
            )}
            <UserCheck className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
            <span className="relative z-10">Lead &amp; DPDP</span>
          </button>
        </div>
      </div>

      {/* Active Plugins Bar */}
      {(config.plugins.whatsappQuickChat ||
        config.plugins.callbackTimePicker ||
        config.plugins.googleSheetsWebhookFormatter) && (
        <div className="border-b border-slate-800/80 bg-slate-950/60 px-5 py-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-slate-400 mr-1">Active Plugins:</span>
          {config.plugins.whatsappQuickChat && (
            <span className="rounded-md border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 text-[11px] font-medium text-emerald-300 whitespace-nowrap">
              WhatsApp Quick-Chat
            </span>
          )}
          {config.plugins.callbackTimePicker && (
            <span className="rounded-md border border-indigo-500/30 bg-indigo-950/40 px-2 py-0.5 text-[11px] font-medium text-indigo-300 whitespace-nowrap">
              Callback Time Picker
            </span>
          )}
          {config.plugins.googleSheetsWebhookFormatter && (
            <span className="rounded-md border border-sky-500/30 bg-sky-950/40 px-2 py-0.5 text-[11px] font-medium text-sky-300 whitespace-nowrap">
              Sheets Webhook Format
            </span>
          )}
        </div>
      )}

      {/* Simulated Widget Body */}
      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait">
          {previewTab === 'chat' ? (
            <motion.div
              key="chat-tab"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>
                  Mode:{' '}
                  <strong className="font-medium text-slate-200">
                    {inSessionKey.trim()
                      ? 'Live Gemini 2.5 Flash'
                      : 'Grounded Knowledge Fallback'}
                  </strong>
                  {' · '}
                  {config.maxResponseLength} cap
                </span>

                <div className="flex items-center gap-3">
                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setMessages([]);
                        setChatError(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-slate-400 hover:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" aria-hidden="true" />
                      <span>Clear</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowKeyInput((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <KeyRound className="h-3 w-3" aria-hidden="true" />
                    <span>{showKeyInput ? 'Hide Test Key' : 'Optional Live Key'}</span>
                  </button>
                </div>
              </div>

              <AnimatePresence>
                {showKeyInput && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16 }}
                    className="mb-3 rounded-lg border border-slate-800 bg-slate-950 p-3"
                  >
                    <label
                      htmlFor="in-session-gemini-key"
                      className="block text-xs font-medium text-slate-300 mb-1"
                    >
                      In-Session Gemini API Key (optional, memory-only, never exported)
                    </label>
                    <input
                      id="in-session-gemini-key"
                      type="password"
                      value={inSessionKey}
                      onChange={(e) => setInSessionKey(e.target.value)}
                      placeholder="Paste key to test live gemini-2.5-flash calls..."
                      className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-mono text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Chat Log */}
              <div
                ref={chatLogRef}
                className="h-56 overflow-y-auto rounded-lg border border-slate-800 bg-[#090d16] p-3 space-y-2.5 scroll-smooth"
                role="log"
                aria-live="polite"
              >
                <div className="max-w-[90%] rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-200">
                  <p>{greetingText}</p>
                </div>

                {messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex flex-col ${
                      msg.role === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[90%] rounded-lg px-3 py-2 text-xs sm:text-sm leading-relaxed ${
                        msg.role === 'user'
                          ? 'text-white'
                          : 'border border-slate-800 bg-slate-900 text-slate-200'
                      }`}
                      style={msg.role === 'user' ? { backgroundColor: palette.hex } : undefined}
                    >
                      {msg.text}
                    </div>
                    <span className="mt-1 font-mono text-[10px] text-slate-500 tabular-nums">
                      {msg.timestamp}
                      {msg.sourceMode === 'gemini-live' ? ' · gemini-2.5-flash' : ''}
                    </span>
                  </motion.div>
                ))}

                {isSending && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="max-w-[70%] rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-400"
                  >
                    Checking approved knowledge pack...
                  </motion.div>
                )}
              </div>

              {chatError && (
                <p className="mt-2 flex items-center gap-1.5 text-xs text-rose-400">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{chatError}</span>
                </p>
              )}

              {/* Quick Prompt Buttons */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {suggestions.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void handleAsk(prompt)}
                    className="rounded-md border border-slate-800 bg-slate-950 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-600 hover:text-white transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              <form onSubmit={handleChatSubmit} className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Test a customer question..."
                  aria-label="Test a customer question"
                  className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                <motion.button
                  type="submit"
                  disabled={isSending || !question.trim()}
                  whileTap={{ scale: 0.96 }}
                  style={{ backgroundColor: palette.hex }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ask</span>
                </motion.button>
              </form>
            </motion.div>
          ) : (
            <motion.form
              key="lead-tab"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleLeadSubmit}
              className="space-y-3"
            >
              <div>
                <label htmlFor="sim-name" className="block text-xs font-medium text-slate-300 mb-1">
                  Full Name *
                </label>
                <input
                  id="sim-name"
                  type="text"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="Ananya Verma"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="sim-contact" className="block text-xs font-medium text-slate-300 mb-1">
                  Email or Phone *
                </label>
                <input
                  id="sim-contact"
                  type="text"
                  value={leadContact}
                  onChange={(e) => setLeadContact(e.target.value)}
                  placeholder="ananya@example.com or +91 98..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {config.plugins.callbackTimePicker && (
                <div>
                  <label htmlFor="sim-slot" className="block text-xs font-medium text-slate-300 mb-1">
                    Preferred Callback Time Slot
                  </label>
                  <select
                    id="sim-slot"
                    value={callbackSlot}
                    onChange={(e) => setCallbackSlot(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-slate-100 focus:border-indigo-500 focus:outline-none"
                  >
                    {CALLBACK_TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="sim-note" className="block text-xs font-medium text-slate-300 mb-1">
                  Enquiry Note
                </label>
                <input
                  id="sim-note"
                  type="text"
                  value={leadNote}
                  onChange={(e) => setLeadNote(e.target.value)}
                  placeholder="Interested in pricing and schedule..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {config.dpdpConsent ? (
                <label className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/70 p-2.5 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-600 accent-indigo-600 shrink-0"
                  />
                  <span>
                    I consent to {displayName} processing my contact details to respond to my enquiry under DPDP guidelines.
                  </span>
                </label>
              ) : (
                <p className="rounded-lg border border-amber-500/40 bg-amber-950/20 px-3 py-2 text-xs text-amber-300">
                  DPDP consent checkbox is disabled in Step 4. Enable it to enforce compliance before lead capture.
                </p>
              )}

              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                style={{ backgroundColor: palette.hex }}
                className="w-full rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-90 transition-opacity cursor-pointer"
              >
                {config.primaryGoal === 'Book Callbacks'
                  ? 'Test Callback Request'
                  : 'Test Lead Submit'}
              </motion.button>

              <AnimatePresence>
                {leadFeedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
                      leadFeedback.type === 'ok'
                        ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                        : 'border-rose-500/40 bg-rose-950/30 text-rose-300'
                    }`}
                  >
                    {leadFeedback.type === 'ok' ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <span>{leadFeedback.text}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Shared Widget Footer: Guardrails + Human Escalation */}
        <div className="mt-4 border-t border-slate-800 pt-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            <span>
              {config.strictGrounding ? 'Strict Grounding On' : 'Standard Grounding'}
              {' · '}
              {config.dpdpConsent ? 'DPDP Gate Active' : 'DPDP Gate Off'}
            </span>
          </span>

          <div className="flex flex-wrap items-center gap-2">
            {config.plugins.whatsappQuickChat && (
              <button
                type="button"
                onClick={() => handleHumanEscalationPreview(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-emerald-600/50 bg-emerald-600/20 px-2.5 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-600/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
                <span>WhatsApp Quick-Chat</span>
              </button>
            )}

            {config.humanEscalation && (
              <button
                type="button"
                onClick={() => handleHumanEscalationPreview(false)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PhoneCall className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Talk to a Human</span>
              </button>
            )}
          </div>
        </div>

        <AnimatePresence>
          {escalationNotice && (
            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-2 text-xs text-indigo-300"
            >
              {escalationNotice}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
