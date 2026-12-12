import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  GitBranch,
  ScanSearch,
  Wrench,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { resolveAccentPalette } from '../data/frictionsAndSamples';
import type { BlueprintConfig, ScanCheckResult } from '../types/blueprint';
import {
  applyAutoFixForCheck,
  runFivePointScan,
  slugifyBusinessName,
} from '../utils/scanner';
import { exportBlueprintZip } from '../utils/zipExporter';

interface FrictionScannerProps {
  config: BlueprintConfig;
  onChange: (updater: (prev: BlueprintConfig) => BlueprintConfig) => void;
  onJumpToStep: (step: number) => void;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function fallbackCopyText(text: string): boolean {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function FrictionScanner({
  config,
  onChange,
  onJumpToStep,
}: FrictionScannerProps) {
  const [hasScannedExplicitly, setHasScannedExplicitly] = useState(false);
  const [scanPulseKey, setScanPulseKey] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  // Feature 3: Monthly ROI & Time-Saved Estimator
  const [monthlyEnquiries, setMonthlyEnquiries] = useState<number>(300);

  // Feature 4: Embed & Deploy Modal
  const [isEmbedOpen, setIsEmbedOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'embed' | 'deploy'>('embed');
  const [copiedTarget, setCopiedTarget] = useState<'iframe' | 'script' | 'git' | null>(null);
  const [copyFailedTarget, setCopyFailedTarget] = useState<'iframe' | 'script' | 'git' | null>(null);

  useEffect(() => {
    if (!isEmbedOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsEmbedOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEmbedOpen]);

  const checks: ScanCheckResult[] = runFivePointScan(config);
  const passCount = checks.filter((c) => c.status === 'pass').length;
  const warningChecks = checks.filter((c) => c.status === 'warning');

  const autoHandledCount = Math.round(monthlyEnquiries * 0.65);
  const hoursSaved = ((autoHandledCount * 4) / 60).toFixed(1);

  const slug = slugifyBusinessName(config.businessName);
  const targetZipName = `${slug}-ai-desk.zip`;
  const resolvedPalette = resolveAccentPalette(config);
  const deployUrl = `https://${slug}-ai-desk.vercel.app`;
  const safeAttrTitle = escapeHtmlAttr(config.businessName.trim() || 'AI Enquiry Desk');
  const safeButtonLabelJson = JSON.stringify(`Ask ${config.businessName.trim() || 'Us'}`).replace(
    /</g,
    '\\u003c'
  );

  const iframeSnippet = `<iframe
  src="${deployUrl}"
  title="${safeAttrTitle}"
  width="100%"
  height="620"
  style="border: 0; border-radius: 14px; max-width: 840px;"
  loading="lazy"
></iframe>`;

  const scriptSnippet = `<script>
  (function () {
    var btn = document.createElement('button');
    btn.textContent = ${safeButtonLabelJson};
    btn.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:9999;background:${resolvedPalette.hex};color:#fff;border:0;border-radius:10px;padding:12px 18px;font:600 14px/1 sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,0.28);';
    var frame = document.createElement('iframe');
    frame.src = '${deployUrl}';
    frame.style.cssText = 'display:none;position:fixed;bottom:76px;right:20px;width:min(420px,calc(100vw - 32px));height:580px;border:0;border-radius:14px;z-index:9999;box-shadow:0 16px 40px rgba(0,0,0,0.45);';
    btn.onclick = function () { frame.style.display = frame.style.display === 'none' ? 'block' : 'none'; };
    document.body.appendChild(frame);
    document.body.appendChild(btn);
  })();
</script>`;

  const gitDeployCommands = `git init
git add .
git commit -m "Add FrictionForge AI enquiry desk"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/${slug}-ai-desk.git
git push -u origin main`;

  const handleCopySnippet = async (target: 'iframe' | 'script' | 'git', text: string) => {
    setCopyFailedTarget(null);
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      copied = fallbackCopyText(text);
    }

    if (copied) {
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2000);
    } else {
      setCopyFailedTarget(target);
    }
  };

  const handleRunScan = () => {
    setHasScannedExplicitly(true);
    setScanPulseKey((k) => k + 1);
    setExportMessage(null);
  };

  const handleAutoFix = (checkId: ScanCheckResult['id']) => {
    onChange((prev) => applyAutoFixForCheck(checkId, prev));
    setHasScannedExplicitly(true);
    setExportMessage(null);
  };

  const handleAutoFixAll = () => {
    onChange((prev) => {
      let updated = prev;
      for (const check of warningChecks) {
        updated = applyAutoFixForCheck(check.id, updated);
      }
      return updated;
    });
    setHasScannedExplicitly(true);
    setExportMessage(null);
  };

  const handleDownloadZip = async () => {
    setExportMessage(null);

    if (!config.businessName.trim() || config.businessName.trim().length < 2) {
      setExportMessage({
        type: 'err',
        text: 'Enter a Business Name in Step 1 (or click Auto-Fix on Deployment Readiness) before exporting.',
      });
      onJumpToStep(1);
      return;
    }

    if (config.knowledgePack.trim().length < 80) {
      setExportMessage({
        type: 'err',
        text: 'Add at least 80 characters in Step 2 Knowledge Pack (or click Auto-Fix) so your widget has grounded facts.',
      });
      onJumpToStep(2);
      return;
    }

    const leadCheck = checks.find((c) => c.id === 'lead-pipe-check');
    if (leadCheck && leadCheck.status === 'warning') {
      setExportMessage({
        type: 'err',
        text: leadCheck.message,
      });
      onJumpToStep(3);
      return;
    }

    setIsExporting(true);
    try {
      const downloadedName = await exportBlueprintZip(config);
      setExportMessage({
        type: 'ok',
        text: `Downloaded ${downloadedName} containing 6 files: index.html, config.json, api/chat.js, vercel.json, .env.example, and README.md.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to build zip archive.';
      setExportMessage({
        type: 'err',
        text: msg,
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div id="scanner" className="rounded-xl border border-slate-800 bg-[#0f1626] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-50">
            5-Point Friction &amp; Bug Scanner
          </h3>
          <p className="mt-0.5 text-xs text-slate-400 font-mono tabular-nums">
            {passCount}/5 checks passing
            {hasScannedExplicitly ? ' · Scan verified' : ''}
          </p>
        </div>

        <motion.button
          type="button"
          onClick={handleRunScan}
          whileTap={{ scale: 0.96 }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/60 bg-indigo-600/15 px-3 py-2 text-xs font-semibold text-indigo-300 hover:bg-indigo-600/25 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Run 5-Point Friction &amp; Bug Scan</span>
        </motion.button>
      </div>

      {/* Animated Readiness Meter */}
      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
        <motion.div
          className={`h-full origin-left ${
            passCount === 5 ? 'bg-emerald-500' : 'bg-indigo-500'
          }`}
          initial={false}
          animate={{ scaleX: passCount / 5 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      {/* Checklist */}
      <ul key={scanPulseKey} className="mt-4 divide-y divide-slate-800/80">
        {checks.map((check, idx) => {
          const isPass = check.status === 'pass';
          return (
            <motion.li
              key={check.id}
              initial={scanPulseKey > 0 ? { opacity: 0.4, x: -4 } : false}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2, delay: scanPulseKey > 0 ? idx * 0.04 : 0 }}
              className="py-3 first:pt-1 last:pb-1"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  {isPass ? (
                    <CheckCircle2
                      className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="h-4 w-4 text-amber-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="text-xs sm:text-sm font-semibold text-slate-100">
                        {check.title}
                      </span>
                      <span
                        className={`font-mono text-[11px] font-semibold ${
                          isPass ? 'text-emerald-400' : 'text-amber-400'
                        }`}
                      >
                        {isPass ? 'Pass' : 'Warning'}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">
                      {check.message}
                    </p>
                  </div>
                </div>

                {!isPass && check.canAutoFix && (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAutoFix(check.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-amber-500/50 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/20 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Wrench className="h-3 w-3" aria-hidden="true" />
                    <span>Auto-Fix</span>
                  </motion.button>
                )}
              </div>
            </motion.li>
          );
        })}
      </ul>

      {warningChecks.length > 1 && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={handleAutoFixAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
          >
            <Wrench className="h-3 w-3" aria-hidden="true" />
            <span>Auto-Fix All {warningChecks.length} Warnings</span>
          </button>
        </div>
      )}

      {/* Estimated Monthly Impact */}
      <div className="mt-5 rounded-lg border border-slate-800 bg-slate-950/70 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-sm font-semibold text-slate-100">
            Estimated Monthly Impact
          </span>
          <span className="font-mono text-xs text-indigo-300 tabular-nums">
            {monthlyEnquiries.toLocaleString()} enquiries/mo
          </span>
        </div>

        <label htmlFor="monthly-enquiries-slider" className="sr-only">
          Monthly Customer Enquiries
        </label>
        <input
          id="monthly-enquiries-slider"
          type="range"
          min={50}
          max={2000}
          step={25}
          value={monthlyEnquiries}
          onChange={(e) => setMonthlyEnquiries(Number(e.target.value))}
          className="mt-3 w-full accent-indigo-500 cursor-pointer"
        />

        <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-500 tabular-nums">
          <span>50</span>
          <span>Monthly Customer Enquiries</span>
          <span>2,000</span>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-800/80 pt-3">
          <div>
            <p className="text-[11px] text-slate-400">
              Repetitive questions auto-handled (~65%)
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-emerald-400 tabular-nums">
              {autoHandledCount.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-400">
              Staff hours saved / month (4 min/enquiry)
            </p>
            <p className="mt-0.5 font-mono text-base font-bold text-slate-100 tabular-nums">
              {hoursSaved} hrs
            </p>
          </div>
        </div>
      </div>

      {/* Export Action */}
      <div className="mt-5 border-t border-slate-800 pt-4">
        <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
          <span>Output Package</span>
          <span className="font-mono text-slate-200">{targetZipName}</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <motion.button
            type="button"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => void handleDownloadZip()}
            disabled={isExporting}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              {isExporting ? 'Bundling .zip...' : 'Download Ready-to-Deploy .zip'}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsEmbedOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>View Embed Code</span>
          </motion.button>
        </div>

        <AnimatePresence>
          {exportMessage && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mt-3 rounded-lg border p-3 text-xs leading-relaxed ${
                exportMessage.type === 'ok'
                  ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                  : 'border-rose-500/40 bg-rose-950/30 text-rose-300'
              }`}
            >
              {exportMessage.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Embed Code Modal */}
      <AnimatePresence>
        {isEmbedOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="embed-modal-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setIsEmbedOpen(false);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl rounded-xl border border-slate-700 bg-[#0f1626] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-3.5">
                <div>
                  <h4 id="embed-modal-title" className="font-display text-lg font-bold text-slate-50">
                    Embed &amp; Deploy Your AI Widget
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Includes <span className="font-mono text-indigo-300">vercel.json</span> and <span className="font-mono text-indigo-300">api/chat.js</span> for zero-config GitHub &amp; Vercel hosting.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEmbedOpen(false)}
                  aria-label="Close embed modal"
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-400 hover:border-slate-500 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Modal Tabs */}
              <div className="mt-4 flex flex-wrap gap-2 border-b border-slate-800 pb-3" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={modalTab === 'embed'}
                  onClick={() => setModalTab('embed')}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    modalTab === 'embed'
                      ? 'border-indigo-500 bg-indigo-600/20 text-white'
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Embed Snippets</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={modalTab === 'deploy'}
                  onClick={() => setModalTab('deploy')}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    modalTab === 'deploy'
                      ? 'border-indigo-500 bg-indigo-600/20 text-white'
                      : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Deploy via GitHub &amp; Vercel</span>
                </button>
              </div>

              {modalTab === 'embed' ? (
                <div className="mt-4 space-y-5">
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-200">
                        Option 1 · Inline Page Embed (&lt;iframe&gt;)
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopySnippet('iframe', iframeSnippet)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
                      >
                        {copiedTarget === 'iframe' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 leading-relaxed">
                      {iframeSnippet}
                    </pre>
                    {copyFailedTarget === 'iframe' && (
                      <p className="mt-1 text-xs text-amber-400">
                        Clipboard access was blocked by the browser. Select the code block above and copy manually.
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-200">
                        Option 2 · Floating Launcher Widget (&lt;script&gt;)
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopySnippet('script', scriptSnippet)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
                      >
                        {copiedTarget === 'script' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 leading-relaxed">
                      {scriptSnippet}
                    </pre>
                    {copyFailedTarget === 'script' && (
                      <p className="mt-1 text-xs text-amber-400">
                        Clipboard access was blocked by the browser. Select the code block above and copy manually.
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-3.5 text-xs text-slate-300 leading-relaxed">
                    <p className="font-semibold text-slate-100 mb-1">
                      Step 1 · Unzip <span className="font-mono text-indigo-300">{targetZipName}</span> &amp; push to GitHub
                    </p>
                    <p className="text-slate-400">
                      Extract the archive into a folder named <span className="font-mono text-slate-200">{slug}-ai-desk</span>, open your terminal inside that folder, and run these commands (replace <span className="font-mono text-slate-200">YOUR_USERNAME</span>):
                    </p>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-200">
                        GitHub Push Commands
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopySnippet('git', gitDeployCommands)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
                      >
                        {copiedTarget === 'git' ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                            <span className="text-emerald-300">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copy Commands</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-200 leading-relaxed">
                      {gitDeployCommands}
                    </pre>
                    {copyFailedTarget === 'git' && (
                      <p className="mt-1 text-xs text-amber-400">
                        Clipboard access was blocked by the browser. Select the commands above and copy manually.
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg border border-slate-800 bg-slate-950/70 p-4 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-100">
                        Step 2 · Import Repository on Vercel (Zero Routing Config)
                      </p>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                        The included <span className="font-mono text-indigo-300">vercel.json</span> automatically bundles <span className="font-mono text-indigo-300">config.json</span> with <span className="font-mono text-indigo-300">api/chat.js</span>. Before clicking Deploy in Vercel, add <span className="font-mono text-slate-200">GEMINI_API_KEY</span> (and optional <span className="font-mono text-slate-200">LEAD_WEBHOOK_URL</span>) under Environment Variables.
                      </p>
                    </div>

                    <a
                      href="https://vercel.com/new"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors whitespace-nowrap"
                    >
                      <span>Open Vercel New Project Import</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
