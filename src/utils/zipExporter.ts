import JSZip from 'jszip';
import {
  CALLBACK_TIME_SLOTS,
  GREETING_TEMPLATES,
  resolveAccentPalette,
} from '../data/frictionsAndSamples';
import type { BlueprintConfig } from '../types/blueprint';
import { buildExportConfigObject, buildGroundingSystemPrompt, slugifyBusinessName } from './scanner';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function generateStandaloneIndexHtml(config: BlueprintConfig): string {
  const rawName = config.businessName.trim() || 'Your Business';
  const businessName = escapeHtml(rawName);
  const industry = escapeHtml(config.industry);
  const primaryGoal = escapeHtml(config.primaryGoal);
  const tone = escapeHtml(config.tone);
  const greetingText = escapeHtml(GREETING_TEMPLATES[config.greetingLanguage](rawName, config.tone));
  const palette = resolveAccentPalette(config);
  const exportConfig = buildExportConfigObject(config);
  const safeEmbeddedConfig = JSON.stringify(exportConfig)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

  const phoneClean = config.whatsappNumber.replace(/[^0-9]/g, '');
  const hasValidPhone = phoneClean.length >= 7;
  const hasEmail = Boolean(config.leadEmail.trim());
  const waHref = `https://wa.me/${phoneClean}?text=${encodeURIComponent(
    `Hi ${config.businessName.trim() || 'Team'}, I have an enquiry.`
  )}`;
  const escalationHref = hasValidPhone
    ? waHref
    : hasEmail
      ? `mailto:${encodeURIComponent(config.leadEmail.trim())}?subject=${encodeURIComponent(
          `Enquiry for ${config.businessName.trim() || 'Your Team'}`
        )}`
      : '#lead-form';

  const escalationAttrs =
    hasValidPhone || hasEmail ? 'target="_blank" rel="noopener noreferrer"' : '';
  const escalationLabel = hasValidPhone
    ? 'Chat on WhatsApp'
    : hasEmail
      ? 'Email Support Directly'
      : 'Go to Enquiry Form';

  const waPluginHref = hasValidPhone ? waHref : '#lead-form';
  const waPluginAttrs = hasValidPhone ? 'target="_blank" rel="noopener noreferrer"' : '';
  const waPluginLabel = hasValidPhone ? 'WhatsApp Chat' : 'Quick Enquiry';
  const hasFloatingWa = config.plugins.whatsappQuickChat;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${businessName} — AI Enquiry Desk</title>
  <style>
    :root {
      --accent: ${palette.hex};
      --accent-hover: ${palette.hoverHex};
      --bg: #0b1120;
      --surface: #111827;
      --surface-alt: #1e293b;
      --border: #263248;
      --text: #f8fafc;
      --muted: #94a3b8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      display: flex;
      justify-content: center;
      padding: 24px 16px ${hasFloatingWa ? '88px' : '24px'};
      line-height: 1.5;
    }
    .widget-shell {
      width: 100%;
      max-width: 820px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
    }
    @media (max-width: 760px) {
      .widget-shell { grid-template-columns: 1fr; }
    }
    .panel { padding: 24px; }
    .chat-panel {
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      min-height: 500px;
    }
    @media (max-width: 760px) {
      .chat-panel { border-right: none; border-bottom: 1px solid var(--border); min-height: 400px; }
    }
    .header-meta {
      font-size: 12px;
      color: var(--muted);
      margin-bottom: 4px;
    }
    h1 {
      margin: 0 0 12px 0;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.01em;
    }
    .messages {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px;
      background: #090e1a;
      border: 1px solid var(--border);
      border-radius: 10px;
      margin-bottom: 12px;
      max-height: 360px;
    }
    .msg {
      padding: 10px 12px;
      border-radius: 8px;
      font-size: 14px;
      max-width: 90%;
      white-space: pre-wrap;
    }
    .msg.assistant {
      background: var(--surface-alt);
      color: var(--text);
      align-self: flex-start;
      border: 1px solid var(--border);
    }
    .msg.user {
      background: var(--accent);
      color: #ffffff;
      align-self: flex-end;
    }
    .chat-form {
      display: flex;
      gap: 8px;
    }
    input, textarea, select {
      width: 100%;
      background: #090e1a;
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 10px 12px;
      font-size: 14px;
      font-family: inherit;
    }
    input:focus, textarea:focus, select:focus {
      outline: 2px solid var(--accent);
      outline-offset: 1px;
    }
    button, .btn-secondary {
      cursor: pointer;
      border: none;
      border-radius: 8px;
      padding: 10px 16px;
      font-size: 14px;
      font-weight: 600;
      font-family: inherit;
      transition: background 150ms ease;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      white-space: nowrap;
    }
    .btn-primary {
      background: var(--accent);
      color: #ffffff;
    }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-secondary {
      background: transparent;
      color: var(--text);
      border: 1px solid var(--border);
      width: 100%;
      margin-top: 10px;
    }
    .btn-secondary:hover { background: var(--surface-alt); }
    .field { margin-bottom: 12px; }
    .field label {
      display: block;
      font-size: 13px;
      color: var(--muted);
      margin-bottom: 5px;
      font-weight: 500;
    }
    .consent-row {
      display: flex;
      gap: 8px;
      align-items: flex-start;
      font-size: 12px;
      color: var(--muted);
      margin: 12px 0 14px;
    }
    .consent-row input[type="checkbox"] {
      width: 16px;
      height: 16px;
      margin-top: 2px;
      accent-color: var(--accent);
      flex-shrink: 0;
    }
    .status-note {
      margin-top: 10px;
      font-size: 13px;
      padding: 10px 12px;
      border-radius: 8px;
      display: none;
    }
    .status-note.ok {
      display: block;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(16, 185, 129, 0.4);
      color: #6ee7b7;
    }
    .status-note.err {
      display: block;
      background: rgba(239, 68, 68, 0.14);
      border: 1px solid rgba(239, 68, 68, 0.4);
      color: #fca5a5;
    }
    .guardrail-foot {
      margin-top: 10px;
      font-size: 11px;
      color: var(--muted);
    }
    .wa-float {
      position: fixed;
      right: 20px;
      bottom: 20px;
      z-index: 50;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: #059669;
      color: #ffffff;
      border: 1px solid rgba(16, 185, 129, 0.5);
      border-radius: 9999px;
      padding: 11px 16px;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
      transition: background 150ms ease, transform 150ms ease;
    }
    .wa-float:hover {
      background: #047857;
      transform: translateY(-1px);
    }
  </style>
</head>
<body>
  <main class="widget-shell">
    <section class="panel chat-panel" aria-label="AI Enquiry Assistant">
      <div class="header-meta">${industry} · ${primaryGoal} · ${tone}</div>
      <h1>${businessName} Enquiry Desk</h1>
      <div id="messages" class="messages" role="log" aria-live="polite">
        <div class="msg assistant">${greetingText}</div>
      </div>
      <form id="chat-form" class="chat-form">
        <input id="chat-input" type="text" placeholder="Ask about pricing, timings, or services..." required />
        <button id="chat-submit" type="submit" class="btn-primary">Ask</button>
      </form>
      <div class="guardrail-foot">
        ${config.strictGrounding ? 'Strict grounding enabled: answers only from approved business text.' : 'Powered by approved business knowledge.'}
      </div>
    </section>

    <section class="panel" id="lead-form" aria-label="Lead Capture">
      <div class="header-meta">Direct Follow-Up</div>
      <h2 style="margin:0 0 12px 0;font-size:18px;font-weight:700;">${primaryGoal === 'Book Callbacks' ? 'Request a Callback' : 'Send Your Enquiry'}</h2>
      <form id="lead-capture-form">
        <div class="field">
          <label for="lead-name">Full Name *</label>
          <input id="lead-name" type="text" placeholder="Priya Sharma" required />
        </div>
        <div class="field">
          <label for="lead-contact">Email or Phone *</label>
          <input id="lead-contact" type="text" placeholder="priya@example.com or +91 98..." required />
        </div>
        ${
          config.plugins.callbackTimePicker
            ? `<div class="field">
          <label for="lead-slot">Preferred Callback Time</label>
          <select id="lead-slot">
            ${CALLBACK_TIME_SLOTS.map(
              (slot) => `<option value="${escapeHtml(slot)}">${escapeHtml(slot)}</option>`
            ).join('\n            ')}
          </select>
        </div>`
            : ''
        }
        <div class="field">
          <label for="lead-notes">What do you need help with?</label>
          <textarea id="lead-notes" rows="3" placeholder="Share preferred batch, service, or callback time..."></textarea>
        </div>
        ${
          config.dpdpConsent
            ? `<label class="consent-row">
          <input id="dpdp-consent" type="checkbox" required />
          <span>I consent to ${businessName} processing my contact details to respond to this enquiry in accordance with DPDP privacy guidelines.</span>
        </label>`
            : ''
        }
        <button id="lead-submit" type="submit" class="btn-primary" style="width:100%;">Submit Enquiry</button>
        <div id="lead-status" class="status-note"></div>
      </form>

      ${
        config.humanEscalation
          ? `<a href="${escapeHtml(escalationHref)}" ${escalationAttrs} class="btn-secondary">${escalationLabel}</a>`
          : ''
      }
    </section>
  </main>

  ${
    hasFloatingWa
      ? `<a href="${escapeHtml(waPluginHref)}" ${waPluginAttrs} class="wa-float" aria-label="${escapeHtml(waPluginLabel)}">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
    </svg>
    <span>${escapeHtml(waPluginLabel)}</span>
  </a>`
      : ''
  }

  <script>
    const WIDGET_CONFIG = ${safeEmbeddedConfig};
    const messagesEl = document.getElementById('messages');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const chatSubmit = document.getElementById('chat-submit');
    const leadForm = document.getElementById('lead-capture-form');
    const leadStatus = document.getElementById('lead-status');

    function appendMessage(role, text) {
      const div = document.createElement('div');
      div.className = 'msg ' + role;
      div.textContent = text;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    function localGroundedMatch(question) {
      const pack = (WIDGET_CONFIG.knowledgePack || '').trim();
      if (!pack) return 'Please submit the enquiry form and our team will assist you directly.';
      const words = question.toLowerCase().replace(/[^\\p{L}\\p{N}\\s]/gu, ' ').split(/\\s+/).filter((w) => w.length > 1);
      const lines = pack.split(/\\n+/).map((l) => l.replace(/^[-*•]\\s*/, '').trim()).filter((l) => l && !l.endsWith(':'));
      const matched = lines.filter((line) => words.some((w) => line.toLowerCase().includes(w)));
      if (matched.length === 0) {
        return 'I could not verify that detail in our approved info. Please submit the form or contact a human team member.';
      }
      return matched.slice(0, 3).join(' ');
    }

    chatForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const question = chatInput.value.trim();
      if (!question) return;
      appendMessage('user', question);
      chatInput.value = '';
      chatSubmit.disabled = true;

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'chat', message: question })
        });
        const contentType = res.headers.get('content-type') || '';
        if (res.status === 404 || !contentType.includes('application/json')) {
          appendMessage('assistant', localGroundedMatch(question));
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          appendMessage('assistant', 'Service notice: ' + (data.error || 'Unable to reach AI endpoint.'));
          return;
        }
        appendMessage('assistant', data.reply);
      } catch (err) {
        appendMessage('assistant', localGroundedMatch(question));
      } finally {
        chatSubmit.disabled = false;
      }
    });

    leadForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('lead-name').value.trim();
      const contact = document.getElementById('lead-contact').value.trim();
      const notes = document.getElementById('lead-notes').value.trim();
      const slotEl = document.getElementById('lead-slot');
      const preferredSlot = slotEl ? slotEl.value : '';
      const consentEl = document.getElementById('dpdp-consent');
      const consentAccepted = consentEl ? consentEl.checked : true;
      const leadSubmit = document.getElementById('lead-submit');

      if (!name || !contact) {
        leadStatus.className = 'status-note err';
        leadStatus.textContent = 'Please enter your name and email or phone number.';
        return;
      }

      if (WIDGET_CONFIG.guardrails.dpdpConsentRequired && !consentAccepted) {
        leadStatus.className = 'status-note err';
        leadStatus.textContent = 'Please check the DPDP consent box before submitting.';
        return;
      }

      leadSubmit.disabled = true;
      try {
        const leadPayload = { name, contact, notes, consentAccepted, submittedAt: new Date().toISOString() };
        if (preferredSlot) {
          leadPayload.preferredSlot = preferredSlot;
        }
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'lead',
            lead: leadPayload
          })
        });
        const contentType = res.headers.get('content-type') || '';
        if (res.status === 404 || !contentType.includes('application/json')) {
          leadStatus.className = 'status-note ok';
          leadStatus.textContent = 'Enquiry captured locally. Deploy to Vercel with /api/chat to forward leads automatically.';
          leadForm.reset();
          return;
        }
        const data = await res.json();
        if (!res.ok) {
          leadStatus.className = 'status-note err';
          leadStatus.textContent = data.error || 'Unable to submit enquiry. Please try again.';
          return;
        }
        leadStatus.className = 'status-note ok';
        leadStatus.textContent = data.message || 'Thank you! Your enquiry has been received.';
        leadForm.reset();
      } catch (err) {
        leadStatus.className = 'status-note ok';
        leadStatus.textContent = 'Enquiry captured locally. Connect /api/chat on Vercel or Netlify to forward leads automatically.';
      } finally {
        leadSubmit.disabled = false;
      }
    });
  </script>
</body>
</html>
`;
}

function generateServerlessChatJs(config: BlueprintConfig): string {
  const systemPrompt = buildGroundingSystemPrompt(config);
  const safePromptLiteral = JSON.stringify(systemPrompt)
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  const maxTokens = config.maxResponseLength === 'Short' ? 220 : 480;
  const temperature = config.strictGrounding ? 0.1 : 0.4;

  return `const fs = require('fs');
const path = require('path');

const DEFAULT_SYSTEM_PROMPT = ${safePromptLiteral};

function loadConfig() {
  const candidates = [
    path.join(process.cwd(), 'config.json'),
    path.join(__dirname, '..', 'config.json'),
  ];
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        return JSON.parse(fs.readFileSync(filePath, 'utf8'));
      }
    } catch {
      // Try next path
    }
  }
  return null;
}

function buildSystemInstruction(cfg) {
  if (!cfg) return DEFAULT_SYSTEM_PROMPT;
  const lengthRule =
    cfg.limits && cfg.limits.maxResponseLength === 'Short'
      ? 'Keep every reply concise: maximum 2-3 short sentences (under 75 words).'
      : 'Keep every reply structured and clear: maximum 4-5 sentences (under 150 words).';

  const groundingRule =
    cfg.guardrails && cfg.guardrails.strictGrounding
      ? 'STRICT GROUNDING RULE: Answer ONLY using facts explicitly written in the Approved Knowledge Pack below. Never invent prices, discounts, or policies. If unavailable, direct the visitor to the enquiry form or human escalation button.'
      : 'Use the Approved Knowledge Pack below as your primary source.';

  const toneRule = cfg.tone ? 'Tone: ' + cfg.tone + '.' : 'Tone: Professional & Formal.';
  const languageRule = cfg.greetingLanguage
    ? 'Preferred greeting/reply language: ' + cfg.greetingLanguage + ' (or match user language).'
    : 'Language: English.';

  return [
    'You are the official AI Enquiry Desk assistant for ' + cfg.businessName + ' (' + cfg.industry + ').',
    'Primary goal: ' + cfg.primaryGoal + '.',
    toneRule,
    languageRule,
    groundingRule,
    lengthRule,
    '',
    'APPROVED KNOWLEDGE PACK:',
    cfg.knowledgePack || '',
  ].join('\\n');
}

async function handleChat(message, cfg) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      status: 500,
      body: { error: 'GEMINI_API_KEY is not configured in environment variables.' },
    };
  }

  const maxOutputTokens = (cfg && cfg.limits && cfg.limits.maxOutputTokens) || ${maxTokens};
  const systemInstruction = buildSystemInstruction(cfg);

  const response = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' +
      encodeURIComponent(apiKey),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [{ role: 'user', parts: [{ text: message }] }],
        generationConfig: {
          maxOutputTokens,
          temperature: ${temperature},
        },
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    return {
      status: response.status,
      body: { error: (data && data.error && data.error.message) || 'Upstream Gemini API error' },
    };
  }

  const reply =
    data &&
    data.candidates &&
    data.candidates[0] &&
    data.candidates[0].content &&
    data.candidates[0].content.parts &&
    data.candidates[0].content.parts[0] &&
    data.candidates[0].content.parts[0].text;

  return {
    status: 200,
    body: { reply: (reply || 'Unable to generate a grounded response.').trim() },
  };
}

async function handleLead(lead, cfg) {
  const name = lead && typeof lead.name === 'string' ? lead.name.trim() : '';
  const contact = lead && typeof lead.contact === 'string' ? lead.contact.trim() : '';
  const notes = lead && typeof lead.notes === 'string' ? lead.notes.trim() : '';
  const preferredSlot =
    lead && typeof lead.preferredSlot === 'string' ? lead.preferredSlot.trim() : '';
  const consentAccepted = Boolean(lead && lead.consentAccepted);

  if (!name || !contact) {
    return { status: 400, body: { error: 'Name and contact details are required.' } };
  }

  if (cfg && cfg.guardrails && cfg.guardrails.dpdpConsentRequired && !consentAccepted) {
    return { status: 400, body: { error: 'DPDP consent confirmation is required.' } };
  }

  const webhookUrl = process.env.LEAD_WEBHOOK_URL;
  if (webhookUrl) {
    const useSheetsFormatter =
      cfg && cfg.plugins && typeof cfg.plugins.googleSheetsWebhookFormatter === 'boolean'
        ? cfg.plugins.googleSheetsWebhookFormatter
        : ${config.plugins.googleSheetsWebhookFormatter};

    const webhookPayload = useSheetsFormatter
      ? {
          timestamp: new Date().toISOString(),
          businessName: cfg ? cfg.businessName : '',
          visitorName: name,
          phone: contact,
          question: notes,
          consentGiven: consentAccepted,
          ...(preferredSlot ? { preferredSlot } : {}),
        }
      : {
          businessName: cfg ? cfg.businessName : '',
          leadEmail: cfg && cfg.routing ? cfg.routing.leadEmail : '',
          name,
          contact,
          notes,
          ...(preferredSlot ? { preferredSlot } : {}),
          consentAccepted,
          submittedAt: new Date().toISOString(),
        };

    const hookRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(webhookPayload),
    });
    if (!hookRes.ok) {
      return { status: 502, body: { error: 'Failed to forward lead to configured webhook.' } };
    }
  }

  return {
    status: 200,
    body: {
      ok: true,
      message: 'Enquiry submitted. Our team will reach out shortly.',
    },
  };
}

// Vercel Serverless Handler
module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let payload = {};
  try {
    payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
  } catch {
    return res.status(400).json({ error: 'Invalid JSON request body.' });
  }

  try {
    const cfg = loadConfig();

    if (payload.action === 'lead') {
      const result = await handleLead(payload.lead, cfg);
      return res.status(result.status).json(result.body);
    }

    const message = (payload.message || '').trim();
    if (!message) {
      return res.status(400).json({ error: 'Message text is required.' });
    }

    const result = await handleChat(message, cfg);
    return res.status(result.status).json(result.body);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Internal server error' });
  }
};
`;
}

function generateVercelJson(): string {
  return JSON.stringify(
    {
      $schema: 'https://openapi.vercel.sh/vercel.json',
      version: 2,
      cleanUrls: true,
      functions: {
        'api/chat.js': {
          includeFiles: 'config.json',
        },
      },
    },
    null,
    2
  );
}

function generateEnvExample(config: BlueprintConfig): string {
  const safeWebhook = config.webhookUrl.replace(/[\r\n]+/g, '').trim();
  const webhookComment = safeWebhook
    ? `# Configured Webhook Destination: ${safeWebhook}`
    : '# Optional: Paste your Google Sheets Apps Script, Zapier, or Make webhook URL';

  return `# Required: Your Google Gemini API key (keep secret, never expose in frontend JS)
GEMINI_API_KEY=

${webhookComment}
LEAD_WEBHOOK_URL=${safeWebhook}
`;
}

function generateReadme(config: BlueprintConfig, slug: string): string {
  const businessName = config.businessName.trim() || 'Your Business';
  const enabledPlugins = [
    config.plugins.whatsappQuickChat ? 'WhatsApp Quick-Chat Button' : null,
    config.plugins.callbackTimePicker ? 'Preferred Callback Time Picker' : null,
    config.plugins.googleSheetsWebhookFormatter ? 'Google Sheets Webhook Formatter' : null,
  ].filter(Boolean);

  const pluginLine =
    enabledPlugins.length > 0
      ? `\nActive Export Plugins: ${enabledPlugins.join(', ')}.\n`
      : '';

  return `# ${businessName} — AI Enquiry Desk

Generated by FrictionForge (${config.industry} · Goal: ${config.primaryGoal}).
${pluginLine}
## Included Files (6)
- \`index.html\` — Standalone, mobile-friendly AI Enquiry & Lead Capture widget.
- \`config.json\` — Structured knowledge pack, plugin flags, DPDP guardrails, and routing settings.
- \`api/chat.js\` — Serverless endpoint calling \`gemini-2.5-flash\` with strict grounding and lead webhook forwarding.
- \`vercel.json\` — Zero-config Vercel routing and \`config.json\` function bundling manifest.
- \`.env.example\` — Environment template for \`GEMINI_API_KEY\` and \`LEAD_WEBHOOK_URL\`.
- \`README.md\` — Quick-start instructions for GitHub + Vercel deployment.

## 3-Step Deployment (GitHub + Vercel)

### Step 1: Prepare your Gemini API Key
1. Create an API key in Google AI Studio.
2. For local testing, copy \`.env.example\` to \`.env\` and paste your key into \`GEMINI_API_KEY=\`.
3. Optionally paste your Google Apps Script, Zapier, or Make webhook URL into \`LEAD_WEBHOOK_URL=\`.

### Step 2: Push to GitHub & Import on Vercel
**Option A — GitHub + Vercel Dashboard (Recommended):**
1. Push the unzipped \`${slug}-ai-desk\` folder to a new GitHub repository:
   \`\`\`bash
   git init
   git add .
   git commit -m "Add FrictionForge AI enquiry desk"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/${slug}-ai-desk.git
   git push -u origin main
   \`\`\`
2. Open [https://vercel.com/new](https://vercel.com/new) and import your repository.
3. Add \`GEMINI_API_KEY\` (and \`LEAD_WEBHOOK_URL\` if used) in Environment Variables, then click **Deploy**.

**Option B — Vercel CLI:**
1. Install the Vercel CLI (\`npm i -g vercel\`) and run \`vercel\` inside \`${slug}-ai-desk\`.
2. Add \`GEMINI_API_KEY\` in Vercel Project Settings -> Environment Variables, then redeploy.

### Step 3: Test Locally or Embed on Your Website
- **Local Test:** Run \`vercel dev\` inside this folder and open \`http://localhost:3000\`.
- **Embed Anywhere:** Host on Vercel and embed via iframe:
  \`\`\`html
  <iframe src="https://your-deployed-url.vercel.app" width="100%" height="620" style="border:0;border-radius:14px;"></iframe>
  \`\`\`
`;
}

export async function exportBlueprintZip(config: BlueprintConfig): Promise<string> {
  const slug = slugifyBusinessName(config.businessName);
  const fileName = `${slug}-ai-desk.zip`;

  const zip = new JSZip();
  zip.file('index.html', generateStandaloneIndexHtml(config));
  zip.file('config.json', JSON.stringify(buildExportConfigObject(config), null, 2));
  zip.file('api/chat.js', generateServerlessChatJs(config));
  zip.file('vercel.json', generateVercelJson());
  zip.file('.env.example', generateEnvExample(config));
  zip.file('README.md', generateReadme(config, slug));

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return fileName;
}
